// Developed by Lead Full-Stack AI Engineer

import React, { useState, useEffect } from 'react';
import { Plus, X, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';

const CommandCenter = () => {
  const [tickets, setTickets] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newTicket, setNewTicket] = useState({ title: '', description: '' });
  const navigate = useNavigate();

  useEffect(() => {
    fetchTickets();
  }, []);

  const fetchTickets = async () => {
    try {
      const res = await axios.get('/api/v1/tickets');
      if (res.status === 200) {
        setTickets(res.data);
      }
    } catch (err) {
      console.error('Failed to fetch tickets', err);
    }
  };

  const handleCreateTicket = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('/api/v1/tickets', newTicket);
      if (res.status === 200 || res.status === 201) {
        setIsModalOpen(false);
        setNewTicket({ title: '', description: '' });
        fetchTickets();
      }
    } catch (err) {
      console.error('Failed to create ticket', err);
    }
  };

  const handleDeleteTicket = async (ticketId) => {
    if (!window.confirm("Are you sure you want to delete this ticket?")) return;
    
    // Optimistic UI update
    setTickets(prev => prev.filter(t => t.id !== ticketId));
    
    try {
      await axios.delete(`/api/v1/tickets/${ticketId}`);
    } catch (err) {
      console.error('Failed to delete ticket', err);
      fetchTickets();
    }
  };

  const executeTicket = (ticketId) => {
    navigate('/arena', { state: { ticketId } });
  };

  const statusColumns = [
    { key: 'open', label: 'Triage' },
    { key: 'in_progress', label: 'PII Scrubbing' },
    { key: 'review', label: 'Review' },
    { key: 'resolved', label: 'Resolved' }
  ];

  const onDragEnd = (result) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;
    if (destination.droppableId === source.droppableId && destination.index === source.index) return;

    setTickets(prevTickets => {
      const newTickets = Array.from(prevTickets);
      const ticketIndex = newTickets.findIndex(t => t.id.toString() === draggableId);
      
      if (ticketIndex !== -1) {
        const [movedTicket] = newTickets.splice(ticketIndex, 1);
        movedTicket.status = destination.droppableId;
        newTickets.push(movedTicket);
      }
      return newTickets;
    });
  };

  return (
    <div className="h-full flex flex-col">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-2xl font-bold text-white">Active Pipeline Command Center</h2>
          <p className="text-gray-400 text-sm mt-1">Manage and orchestrate automated bug fixes. Author: Lead Full-Stack AI Engineer</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-white px-4 py-2 rounded-md transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Ticket
        </button>
      </div>

      <DragDropContext onDragEnd={onDragEnd}>
        <div className="flex-1 flex gap-6 overflow-x-auto pb-4">
          {statusColumns.map((col) => (
            <div key={col.key} className="w-80 flex-shrink-0 flex flex-col bg-surface/50 rounded-xl border border-gray-800 p-4">
              <h3 className="font-semibold text-gray-300 mb-4 flex justify-between items-center">
                {col.label}
                <span className="bg-background px-2 py-0.5 rounded-full text-xs text-gray-500">
                  {tickets.filter(t => t.status === col.key).length}
                </span>
              </h3>
              
              <Droppable droppableId={col.key}>
                {(provided, snapshot) => (
                  <div 
                    ref={provided.innerRef} 
                    {...provided.droppableProps}
                    className={`flex-1 overflow-y-auto space-y-3 p-1 min-h-[200px] rounded-lg transition-colors ${snapshot.isDraggingOver ? 'bg-gray-800/50' : ''}`}
                  >
                    {tickets.filter(t => t.status === col.key).map((ticket, index) => (
                      <Draggable key={ticket.id} draggableId={ticket.id.toString()} index={index}>
                        {(provided, snapshot) => (
                          <div 
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            className={`relative bg-surface p-4 rounded-lg border border-gray-700 hover:border-primary/50 transition-colors cursor-grab active:cursor-grabbing group ${snapshot.isDragging ? 'shadow-2xl shadow-blue-900/20 rotate-2 z-50' : ''}`}
                          >
                            <div className="absolute top-4 right-4 bg-error/20 text-error text-[10px] font-bold px-2 py-0.5 rounded border border-error/30">
                              UFD
                            </div>
                            <div className="flex justify-between items-start mb-2 pr-10">
                              <span className="text-xs font-mono text-primary bg-primary/10 px-2 py-1 rounded">AET-{ticket.id}</span>
                              <div className="flex items-center gap-2">
                                <span className="text-xs text-gray-500">{new Date(ticket.created_at).toLocaleDateString()}</span>
                                <button 
                                  onClick={(e) => { e.stopPropagation(); handleDeleteTicket(ticket.id); }}
                                  className="text-gray-500 hover:text-red-400 transition-colors"
                                  title="Delete Ticket"
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </div>
                            <h4 className="font-medium text-gray-200 mb-2">{ticket.title}</h4>
                            <p className="text-sm text-gray-400 line-clamp-2">{ticket.description}</p>
                            
                            {col.key === 'open' && (
                              <button 
                                onClick={() => executeTicket(ticket.id)}
                                className="mt-4 w-full text-sm bg-primary/20 text-primary hover:bg-primary hover:text-white py-1.5 rounded transition-colors opacity-0 group-hover:opacity-100"
                              >
                                Execute Fix
                              </button>
                            )}
                            {col.key === 'review' && (
                              <button 
                                onClick={() => navigate('/review')}
                                className="mt-4 w-full text-sm bg-success/20 text-success hover:bg-success hover:text-white py-1.5 rounded transition-colors opacity-0 group-hover:opacity-100"
                              >
                                Review PR
                              </button>
                            )}
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </div>
          ))}
        </div>
      </DragDropContext>

      {isModalOpen && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-surface w-full max-w-lg rounded-xl border border-gray-800 shadow-2xl overflow-hidden">
            <div className="flex justify-between items-center p-6 border-b border-gray-800">
              <h3 className="text-lg font-bold text-white">Create New Bug Ticket</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleCreateTicket} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Issue Title</label>
                <input
                  type="text"
                  value={newTicket.title}
                  onChange={(e) => setNewTicket({...newTicket, title: e.target.value})}
                  className="w-full bg-background border border-gray-700 rounded-md px-4 py-2 text-gray-200 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Description (May include PII)</label>
                <textarea
                  value={newTicket.description}
                  onChange={(e) => setNewTicket({...newTicket, description: e.target.value})}
                  rows={4}
                  className="w-full bg-background border border-gray-700 rounded-md px-4 py-2 text-gray-200 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                  required
                />
              </div>
              
              <div className="pt-4 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-gray-400 hover:text-white transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-primary hover:bg-primary/90 text-white px-6 py-2 rounded-md transition-colors"
                >
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CommandCenter;
