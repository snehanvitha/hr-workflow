import React, { useState } from "react";
import ReactFlow, {
  addEdge,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  Handle,
  Position
} from "reactflow";
import "reactflow/dist/style.css";
import { simulateAPI } from "./api";

function App() {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [selectedNode, setSelectedNode] = useState(null);
  const [error, setError] = useState("");
  const [formData, setFormData] = useState({});

  const addNode = (type) => {
    if (type === "Start" && nodes.some(n => n.data.label === "Start")) {
      alert("Only one Start node allowed!");
      return;
    }

    const newNode = {
      id: Date.now().toString(),
      data: {
        label: type,
        title: "",
        assignee: "",
        role: "",
        dueDate: ""
      },
      position: {
        x: Math.random() * 400,
        y: Math.random() * 400
      },
      type: "custom"
    };

    setNodes((nds) => [...nds, newNode]);
  };

  const onConnect = (params) =>
    setEdges((eds) => addEdge(params, eds));

  const updateNode = (field, value) => {
  setNodes((nds) => {
    const updated = nds.map((n) =>
      n.id === selectedNode.id
        ? { ...n, data: { ...n.data, [field]: value } }
        : n
    );

    // 🔥 IMPORTANT: update selectedNode from SAME state
    const newSelected = updated.find((n) => n.id === selectedNode.id);
    setSelectedNode(newSelected);

    return updated;
  });
};

  const deleteNode = () => {
    setNodes(nodes.filter(n => n.id !== selectedNode.id));
    setEdges(edges.filter(e => e.source !== selectedNode.id && e.target !== selectedNode.id));
    setSelectedNode(null);
  };

  const clearAll = () => {
    setNodes([]);
    setEdges([]);
    setSelectedNode(null);
  };

  const onSelectionChange = ({ nodes }) => {
    if (nodes.length > 0) {
      setSelectedNode(nodes[0]);
    } else {
      setSelectedNode(null);
    }
  };

  const runSimulation = async () => {
    setError("");

    if (nodes.length === 0) {
      setError("No workflow created!");
      return;
    }

    const hasStart = nodes.some(n => n.data.label === "Start");
    const hasEnd = nodes.some(n => n.data.label === "End");

    if (!hasStart || !hasEnd) {
      setError("Workflow must have Start and End nodes!");
      return;
    }

    const workflow = nodes.map(n => n.data.label);

    await simulateAPI(workflow);

    let result = "🚀 Workflow Execution:\n\n";

    nodes.forEach((node, i) => {
      result += `${i + 1}. ${node.data.label}`;

      if (node.data.title) result += ` - ${node.data.title}`;
      if (node.data.assignee) result += ` (👤 ${node.data.assignee})`;
      if (node.data.role) result += ` (⭐ ${node.data.role})`;
      if (node.data.dueDate) result += ` (📅 ${node.data.dueDate})`;

      result += "\n";
    });

    alert(result);
  };

  const nodeTypes = {
    custom: ({ data }) => (
      <div style={{
        padding: 10,
        border: "1px solid #333",
        borderRadius: "8px",
        background: "white",
        minWidth: "150px",
        maxWidth: "220px",
        wordWrap: "break-word",
        textAlign: "center",
        position: "relative"
      }}>
        <Handle type="target" position={Position.Top} />

        <strong>{data.label}</strong>

        {data.title && <div>{data.title}</div>}
        {data.assignee && <div>👤 {data.assignee}</div>}
        {data.role && <div>⭐ {data.role}</div>}
        {data.dueDate && <div>📅 {data.dueDate}</div>}

        <Handle type="source" position={Position.Bottom} />
      </div>
    )
  };

  return (
    <div style={{ display: "flex", height: "100vh", fontFamily: "sans-serif" }}>
      
      <div style={{ width: "200px", background: "#f3f4f6", padding: "10px" }}>
        <h3>Nodes</h3>

        <button style={btn} onClick={() => addNode("Start")}>Start</button><br/><br/>
        <button style={btn} onClick={() => addNode("Task")}>Task</button><br/><br/>
        <button style={btn} onClick={() => addNode("Approval")}>Approval</button><br/><br/>
        <button style={btn} onClick={() => addNode("End")}>End</button><br/><br/>

        <button style={btn} onClick={runSimulation}>▶ Run</button><br/><br/>
        <button style={btn} onClick={clearAll}>🗑 Clear</button>

        {error && <p style={{ color: "red" }}>{error}</p>}
      </div>

      <div style={{ flex: 1 }}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onNodeClick={(e, node) => {
  setSelectedNode(node);
  setFormData(node.data); // 🔥 IMPORTANT
}}
          onSelectionChange={onSelectionChange}
          nodesDraggable={true}
          elementsSelectable={true}
          fitView
        >
          <Controls />
          <Background />
        </ReactFlow>
      </div>

      <div style={{ width: "250px", background: "#e5e7eb", padding: "10px" }}>
        <h3>Node Settings</h3>

        {selectedNode ? (
          <>
            <p>Type: {selectedNode.data.label}</p>

            {/* ✅ FIXED INPUTS */}
            <input
  style={input}
  placeholder="Title"
  value={formData.title || ""}
  onChange={(e) => {
    setFormData({ ...formData, title: e.target.value });
    updateNode("title", e.target.value);
  }}
/>

            {selectedNode.data.label === "Task" && (
              <>
                <input
  style={input}
  placeholder="Assignee"
  value={formData.assignee || ""}
  onChange={(e) => {
    setFormData({ ...formData, assignee: e.target.value });
    updateNode("assignee", e.target.value);
  }}
/>

                <input
  style={input}
  placeholder="Due Date"
  value={formData.dueDate || ""}
  onChange={(e) => {
    setFormData({ ...formData, dueDate: e.target.value });
    updateNode("dueDate", e.target.value);
  }}
/>
              </>
            )}

            {selectedNode.data.label === "Approval" && (
              <input
                style={input}
                placeholder="Approver Role"
                value={selectedNode?.data?.role || ""}
                onChange={(e) => updateNode("role", e.target.value)}
              />
            )}

            <button
              style={{ ...btn, marginTop: "10px", background: "red", color: "white" }}
              onClick={deleteNode}
            >
              Delete Node
            </button>
          </>
        ) : (
          <p>Select a node</p>
        )}
      </div>
    </div>
  );
}

const btn = {
  padding: "6px",
  borderRadius: "6px",
  border: "none",
  cursor: "pointer",
  width: "100%"
};

const input = {
  width: "100%",
  marginBottom: "10px",
  padding: "5px"
};

export default App;