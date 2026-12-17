import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  MarkerType
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import './App.css';

const api = axios.create({ baseURL: '/api' });

function App() {
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [user, setUser] = useState(
    JSON.parse(localStorage.getItem('user') || 'null')
  );
  const [authMode, setAuthMode] = useState('login');
  const [authForm, setAuthForm] = useState({
    name: '',
    email: '',
    password: ''
  });

  const [projects, setProjects] = useState([]);
  const [projectId, setProjectId] = useState('');
  const [projectName, setProjectName] = useState('');
  const [services, setServices] = useState([]);
  const [dependencies, setDependencies] = useState([]);
  const [serviceName, setServiceName] = useState('');
  const [sourceId, setSourceId] = useState('');
  const [targetId, setTargetId] = useState('');
  const [failedServiceId, setFailedServiceId] = useState('');
  const [simulation, setSimulation] = useState(null);
  const [history, setHistory] = useState([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);

  const authHeaders = {
    headers: { Authorization: `Bearer ${token}` }
  };

  const notify = (text, isError = false) => {
    setMessage(isError ? '' : text);
    setError(isError ? text : '');
  };

  const loadProjects = useCallback(async () => {
    if (!token) return;

    try {
      const response = await api.get('/projects', authHeaders);
      setProjects(response.data.projects || []);

      if (response.data.projects?.length) {
        setProjectId((current) =>
          response.data.projects.some((p) => p._id === current)
            ? current
            : response.data.projects[0]._id
        );
      } else {
        setProjectId('');
      }
    } catch (err) {
      notify(err.response?.data?.message || 'Could not load projects', true);
    }
  }, [token]);

  const loadProjectData = useCallback(async () => {
    if (!token || !projectId) {
      setServices([]);
      setDependencies([]);
      setHistory([]);
      setNodes([]);
      setEdges([]);
      return;
    }

    try {
      const [serviceResponse, dependencyResponse, historyResponse] =
        await Promise.all([
          api.get(`/services/${projectId}`, authHeaders),
          api.get(`/dependencies/${projectId}`, authHeaders),
          api.get(`/simulations/history/${projectId}`, authHeaders)
        ]);

      const serviceData = serviceResponse.data.services || [];
      const dependencyData = dependencyResponse.data.dependencies || [];

      setServices(serviceData);
      setDependencies(dependencyData);
      setHistory(historyResponse.data.simulations || []);

      const affected = simulation?.affectedServices?.map((s) =>
        typeof s === 'string' ? s : s._id
      ) || [];

      setNodes(
        serviceData.map((service, index) => ({
          id: service._id,
          position: {
            x: 100 + (index % 3) * 240,
            y: 80 + Math.floor(index / 3) * 150
          },
          data: { label: service.name },
          style: {
            background: affected.includes(service._id)
              ? '#7f263c'
              : '#172b47',
            color: '#fff',
            border: '1px solid #60a5fa',
            borderRadius: 9,
            padding: 14,
            minWidth: 130
          }
        }))
      );

      setEdges(
        dependencyData.map((dependency) => ({
          id: dependency._id,
          source: dependency.source._id,
          target: dependency.target._id,
          label: 'depends on',
          animated: true,
          markerEnd: { type: MarkerType.ArrowClosed },
          style: { stroke: '#60a5fa' },
          labelStyle: { fill: '#aab8ce', fontSize: 11 }
        }))
      );
    } catch (err) {
      notify(err.response?.data?.message || 'Could not load project data', true);
    }
  }, [token, projectId, simulation, setNodes, setEdges]);

  useEffect(() => {
    if (token) loadProjects();
  }, [token, loadProjects]);

  useEffect(() => {
    if (projectId) loadProjectData();
  }, [projectId, loadProjectData]);

  const handleAuth = async (event) => {
    event.preventDefault();
    notify('');

    try {
      const endpoint = authMode === 'register'
        ? '/auth/register'
        : '/auth/login';

      const response = await api.post(endpoint, authForm);
      const { token: newToken, user: newUser } = response.data;

      localStorage.setItem('token', newToken);
      localStorage.setItem('user', JSON.stringify(newUser));

      setToken(newToken);
      setUser(newUser);
      notify(response.data.message);
    } catch (err) {
      notify(err.response?.data?.message || 'Authentication failed', true);
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken('');
    setUser(null);
    setProjects([]);
    setProjectId('');
    setServices([]);
    setDependencies([]);
    setSimulation(null);
    setHistory([]);
    notify('Logged out successfully');
  };

  const createProject = async (event) => {
    event.preventDefault();

    try {
      const response = await api.post(
        '/projects',
        { name: projectName },
        authHeaders
      );

      setProjectName('');
      notify('Project created successfully');
      await loadProjects();
      setProjectId(response.data.project._id);
    } catch (err) {
      notify(err.response?.data?.message || 'Project creation failed', true);
    }
  };

  const createService = async (event) => {
    event.preventDefault();

    try {
      await api.post(
        '/services',
        { name: serviceName, projectId },
        authHeaders
      );

      setServiceName('');
      notify('Service created successfully');
      await loadProjectData();
    } catch (err) {
      notify(err.response?.data?.message || 'Service creation failed', true);
    }
  };

  const createDependency = async (event) => {
    event.preventDefault();

    try {
      await api.post(
        '/dependencies',
        { projectId, sourceId, targetId },
        authHeaders
      );

      notify('Dependency created successfully');
      await loadProjectData();
    } catch (err) {
      notify(err.response?.data?.message || 'Dependency creation failed', true);
    }
  };

  const runSimulation = async () => {
    if (!failedServiceId) {
      notify('Select a service to simulate', true);
      return;
    }

    try {
      const response = await api.post(
        '/simulations',
        { projectId, serviceId: failedServiceId },
        authHeaders
      );

      const result = response.data;
      setSimulation(result);
      notify('Failure simulation completed');
      await loadProjectData();
    } catch (err) {
      notify(err.response?.data?.message || 'Simulation failed', true);
    }
  };

  const exportReport = () => {
    if (!simulation) {
      notify('Run a simulation before exporting a report', true);
      return;
    }

    const report = {
      project: projects.find((p) => p._id === projectId)?.name,
      generatedAt: new Date().toISOString(),
      failedService: simulation.failedService?.name,
      affectedServices: simulation.affectedServices?.map((s) => s.name),
      affectedCount: simulation.affectedCount,
      totalServices: simulation.totalServices,
      blastRadiusScore: simulation.blastRadiusScore,
      severity: simulation.severity
    };

    const blob = new Blob([JSON.stringify(report, null, 2)], {
      type: 'application/json'
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'blastradius-report.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  if (!token) {
    return (
      <div className="auth-card">
        <div className="logo">Blast<span>Radius</span></div>
        <p className="muted">Service Dependency Mapping & Failure Simulator</p>

        <h1>{authMode === 'login' ? 'Welcome back' : 'Create account'}</h1>

        <form onSubmit={handleAuth}>
          {authMode === 'register' && (
            <div className="field">
              <label>Full name</label>
              <input
                required
                value={authForm.name}
                onChange={(e) =>
                  setAuthForm({ ...authForm, name: e.target.value })
                }
                placeholder="Your name"
              />
            </div>
          )}

          <div className="field">
            <label>Email</label>
            <input
              type="email"
              required
              value={authForm.email}
              onChange={(e) =>
                setAuthForm({ ...authForm, email: e.target.value })
              }
              placeholder="you@example.com"
            />
          </div>

          <div className="field">
            <label>Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={authForm.password}
              onChange={(e) =>
                setAuthForm({ ...authForm, password: e.target.value })
              }
              placeholder="At least 6 characters"
            />
          </div>

          <button className="btn full">
            {authMode === 'login' ? 'Login' : 'Register'}
          </button>
        </form>

        <p className="muted">
          {authMode === 'login' ? "Don't have an account?" : 'Already registered?'}
          {' '}
          <button
            className="btn btn-secondary"
            onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}
          >
            {authMode === 'login' ? 'Register' : 'Login'}
          </button>
        </p>

        {message && <div className="message">{message}</div>}
        {error && <div className="message error">{error}</div>}
      </div>
    );
  }

  return (
    <div className="app">
      <header className="topbar">
        <div className="logo">Blast<span>Radius</span></div>
        <div className="user-area">
          <span>{user?.name || 'User'}</span>
          <button className="btn btn-secondary" onClick={logout}>Logout</button>
        </div>
      </header>

      <main className="container">
        <div className="heading">
          <div>
            <h1>Service Dependency Dashboard</h1>
            <p className="muted">Monitor dependencies and predict failure impact.</p>
          </div>

          <select
            value={projectId}
            onChange={(e) => {
              setProjectId(e.target.value);
              setSimulation(null);
            }}
          >
            <option value="">Select project</option>
            {projects.map((project) => (
              <option key={project._id} value={project._id}>
                {project.name}
              </option>
            ))}
          </select>
        </div>

        {message && <div className="message">{message}</div>}
        {error && <div className="message error">{error}</div>}

        <section className="grid">
          <div className="stat">
            <p>Total Projects</p>
            <strong>{projects.length}</strong>
          </div>
          <div className="stat">
            <p>Total Services</p>
            <strong>{services.length}</strong>
          </div>
          <div className="stat">
            <p>Dependencies</p>
            <strong>{dependencies.length}</strong>
          </div>
          <div className="stat">
            <p>Simulations</p>
            <strong>{history.length}</strong>
          </div>
        </section>

        <section className="workspace">
          <div className="panel">
            <h2>Project Management</h2>

            <form onSubmit={createProject}>
              <div className="field">
                <label>New project name</label>
                <input
                  required
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  placeholder="e.g. E-commerce Platform"
                />
              </div>
              <button className="btn full">Create Project</button>
            </form>

            <hr />

            <h2>Add Service</h2>
            <form onSubmit={createService}>
              <div className="field">
                <label>Service name</label>
                <input
                  required
                  value={serviceName}
                  onChange={(e) => setServiceName(e.target.value)}
                  placeholder="e.g. Payment Service"
                  disabled={!projectId}
                />
              </div>
              <button className="btn full" disabled={!projectId}>
                Add Service
              </button>
            </form>

            <hr />

            <h2>Add Dependency</h2>
            <form onSubmit={createDependency}>
              <div className="field">
                <label>Source (depends on)</label>
                <select
                  value={sourceId}
                  onChange={(e) => setSourceId(e.target.value)}
                  required
                >
                  <option value="">Select source</option>
                  {services.map((s) => (
                    <option key={s._id} value={s._id}>{s.name}</option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label>Target (required service)</label>
                <select
                  value={targetId}
                  onChange={(e) => setTargetId(e.target.value)}
                  required
                >
                  <option value="">Select target</option>
                  {services.map((s) => (
                    <option key={s._id} value={s._id}>{s.name}</option>
                  ))}
                </select>
              </div>

              <button className="btn full" disabled={!projectId || services.length < 2}>
                Add Dependency
              </button>
            </form>

            <hr />

            <h2>Failure Simulation</h2>
            <div className="field">
              <label>Select failed service</label>
              <select
                value={failedServiceId}
                onChange={(e) => setFailedServiceId(e.target.value)}
              >
                <option value="">Select service</option>
                {services.map((s) => (
                  <option key={s._id} value={s._id}>{s.name}</option>
                ))}
              </select>
            </div>

            <button
              className="btn btn-danger full"
              onClick={runSimulation}
              disabled={!projectId || !services.length}
            >
              Simulate Failure
            </button>

            {simulation && (
              <div className="result">
                <h3>Simulation Result</h3>
                <p>Failed: {simulation.failedService?.name}</p>
                <p>Affected: {simulation.affectedCount}</p>
                <p>Blast Radius: {simulation.blastRadiusScore}%</p>
                <p className="severity">{simulation.severity}</p>
                <button className="btn full" onClick={exportReport}>
                  Export JSON Report
                </button>
              </div>
            )}
          </div>

          <div>
            <div className="panel">
              <h2>Dependency Graph</h2>
              <p className="muted">
                Blue nodes represent services. Red nodes represent affected services.
              </p>
              <div className="graph">
                {nodes.length ? (
                  <ReactFlow
                    nodes={nodes}
                    edges={edges}
                    onNodesChange={onNodesChange}
                    onEdgesChange={onEdgesChange}
                    fitView
                  >
                    <Background color="#34435e" gap={20} />
                    <Controls />
                    <MiniMap />
                  </ReactFlow>
                ) : (
                  <div className="empty">
                    Create a project and add services to see the graph.
                  </div>
                )}
              </div>
            </div>

            <div className="panel" style={{ marginTop: 18 }}>
              <h2>Services</h2>
              <div className="service-list">
                {services.map((service) => (
                  <div className="service-item" key={service._id}>
                    {service.name}
                    <span className="status">{service.status}</span>
                  </div>
                ))}
                {!services.length && (
                  <p className="muted">No services added yet.</p>
                )}
              </div>
            </div>

            <div className="panel" style={{ marginTop: 18 }}>
              <h2>Simulation History</h2>
              {history.map((item) => (
                <div className="service-item" key={item._id}>
                  <strong>{item.failedService?.name || 'Unknown service'}</strong>
                  <p>
                    Affected: {item.affectedCount} | Score: {item.blastRadiusScore}%
                  </p>
                  <span className="severity">{item.severity}</span>
                </div>
              ))}
              {!history.length && (
                <p className="muted">No simulation history yet.</p>
              )}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;