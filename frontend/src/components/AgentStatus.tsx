import React from 'react';
import { useChatStore } from '../store/chatStore';

export const AgentStatus: React.FC = () => {
  const { tasks } = useChatStore();

  // Default demo agents - in production this would come from the backend
  const agents = [
    { id: 'researcher', name: 'Research Agent', status: 'idle', tasksCompleted: 0 },
    { id: 'coder', name: 'Coder Agent', status: 'idle', tasksCompleted: 0 },
    { id: 'reviewer', name: 'Reviewer Agent', status: 'idle', tasksCompleted: 0 },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
      case 'running':
        return 'bg-green-500';
      case 'completed':
        return 'bg-blue-500';
      case 'failed':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'active':
      case 'running':
        return 'Working';
      case 'completed':
        return 'Done';
      case 'failed':
        return 'Failed';
      default:
        return 'Idle';
    }
  };

  return (
    <div className="agent-status p-4 h-full">
      <h2 className="text-lg font-semibold mb-4 text-gray-200">Agent Status</h2>

      <div className="space-y-4">
        <div className="text-sm text-gray-400 mb-4">
          <p>Active agents in your team</p>
        </div>

        {agents.map((agent) => (
          <div
            key={agent.id}
            className="agent-item bg-gray-700/50 rounded-lg p-3"
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <div className={`w-2.5 h-2.5 rounded-full ${getStatusColor(agent.status)}`} />
                <span className="text-sm font-medium text-gray-200">
                  {agent.name}
                </span>
              </div>
              <span className="text-xs text-gray-400">
                {getStatusText(agent.status)}
              </span>
            </div>

            <div className="text-xs text-gray-500">
              <div className="flex justify-between">
                <span>Tasks completed:</span>
                <span className="text-gray-300">{agent.tasksCompleted}</span>
              </div>
            </div>
          </div>
        ))}

        <div className="border-t border-gray-600 pt-4 mt-6">
          <h3 className="text-sm font-medium text-gray-300 mb-3">Recent Tasks</h3>
          {tasks.length === 0 ? (
            <p className="text-xs text-gray-500">No tasks yet</p>
          ) : (
            <div className="space-y-2">
              {tasks.slice(-3).map((task) => (
                <div key={task.id} className="text-xs bg-gray-700/30 rounded p-2">
                  <div className="font-medium text-gray-300">{task.subject}</div>
                  <div className={`text-${task.status === 'completed' ? 'green' : 'gray'}-400`}>
                    {task.status}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};