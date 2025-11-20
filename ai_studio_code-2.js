import React, { useState } from 'react';
import { Users, Dumbbell, Calendar, CheckCircle, PlayCircle, Trash2, GripVertical, Eye, Edit3 } from 'lucide-react';

// --- MOCK DATA ---
const INITIAL_ATHLETES = [
  { id: 1, name: 'Tyler Glasnow', status: 'Active' },
  { id: 2, name: 'Paul Skenes', status: 'Active' },
  { id: 3, name: 'Jacob deGrom', status: 'Rehab' },
];

const DRILL_DATABASE = [
  { id: 'd1', name: 'J-Band Routine', category: 'Warmup', duration: '10 min' },
  { id: 'd2', name: 'Pivot Pickoffs', category: 'Mechanics', duration: '15 reps' },
  { id: 'd3', name: 'Long Toss (120ft)', category: 'Throwing', duration: '15 min' },
  { id: 'd4', name: 'Mound Velos', category: 'Bullpen', duration: '20 pitches' },
  { id: 'd5', name: 'Medicine Ball Slams', category: 'Power', duration: '3x10' },
  { id: 'd6', name: 'Scap Retractions', category: 'Recovery', duration: '2x15' },
  { id: 'd7', name: 'Weighted Ball Holds', category: 'Arm Care', duration: '30 sec' },
];

export default function App() {
  // --- STATE ---
  const [viewMode, setViewMode] = useState('coach'); // 'coach' or 'athlete'
  const [selectedAthlete, setSelectedAthlete] = useState(INITIAL_ATHLETES[0]);
  const [program, setProgram] = useState({
    1: [], // Athlete 1 drills
    2: [], // Athlete 2 drills
    3: []  // Athlete 3 drills
  });
  const [draggingDrill, setDraggingDrill] = useState(null);

  // --- HANDLERS ---

  // Start Dragging (from Library)
  const handleDragStart = (e, drill) => {
    setDraggingDrill(drill);
    e.dataTransfer.effectAllowed = "copy";
  };

  // Handle Drop (into Program)
  const handleDrop = (e) => {
    e.preventDefault();
    if (!draggingDrill) return;

    // Add unique instance of drill to the selected athlete's program
    const newDrillInstance = { 
      ...draggingDrill, 
      instanceId: Date.now(), // Unique ID for this specific instance
      completed: false 
    };

    setProgram(prev => ({
      ...prev,
      [selectedAthlete.id]: [...(prev[selectedAthlete.id] || []), newDrillInstance]
    }));
    
    setDraggingDrill(null);
  };

  const handleDragOver = (e) => {
    e.preventDefault(); // Necessary to allow dropping
  };

  // Delete Drill from Program
  const removeDrill = (instanceId) => {
    setProgram(prev => ({
      ...prev,
      [selectedAthlete.id]: prev[selectedAthlete.id].filter(d => d.instanceId !== instanceId)
    }));
  };

  // Toggle Completion (Athlete Mode)
  const toggleComplete = (instanceId) => {
    setProgram(prev => ({
      ...prev,
      [selectedAthlete.id]: prev[selectedAthlete.id].map(d => 
        d.instanceId === instanceId ? { ...d, completed: !d.completed } : d
      )
    }));
  };

  // --- COMPONENTS ---

  const Sidebar = () => (
    <div className="w-64 bg-slate-900 text-white flex flex-col h-screen border-r border-slate-700">
      <div className="p-6 border-b border-slate-700">
        <h1 className="font-bold text-xl tracking-wider text-blue-400">VELOSTACK</h1>
        <p className="text-xs text-slate-400 mt-1">Performance Systems</p>
      </div>
      
      <div className="p-4">
        <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-3">Roster</h2>
        <div className="space-y-1">
          {INITIAL_ATHLETES.map(athlete => (
            <button
              key={athlete.id}
              onClick={() => setSelectedAthlete(athlete)}
              className={`w-full flex items-center p-3 rounded-lg text-sm transition-all ${
                selectedAthlete.id === athlete.id 
                ? 'bg-blue-600 text-white shadow-lg' 
                : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              <Users size={16} className="mr-3 opacity-70" />
              {athlete.name}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-auto p-4 border-t border-slate-800">
        <div className="flex items-center justify-between bg-slate-800 p-2 rounded text-xs">
          <span className={viewMode === 'coach' ? 'text-blue-400' : 'text-slate-400'}>Coach View</span>
          
          {/* Simple Toggle Switch */}
          <button 
            onClick={() => setViewMode(viewMode === 'coach' ? 'athlete' : 'coach')}
            className="relative w-10 h-5 bg-slate-600 rounded-full transition-colors"
          >
            <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-transform ${viewMode === 'coach' ? 'left-1' : 'translate-x-6 left-0'}`}></div>
          </button>
          
          <span className={viewMode === 'athlete' ? 'text-green-400' : 'text-slate-400'}>Athlete View</span>
        </div>
      </div>
    </div>
  );

  // COACH VIEW: The Builder Interface
  const CoachInterface = () => (
    <div className="flex flex-1 h-screen overflow-hidden bg-slate-50">
      {/* Middle Column: The Canvas (Drop Zone) */}
      <div className="flex-1 p-8 flex flex-col h-full">
        <div className="flex justify-between items-end mb-6">
          <div>
            <h2 className="text-3xl font-bold text-slate-800">{selectedAthlete.name}</h2>
            <p className="text-slate-500 flex items-center mt-1">
              <Calendar size={16} className="mr-2" /> Today's Programming
            </p>
          </div>
          <div className="text-right">
             <span className="bg-green-100 text-green-800 text-xs px-3 py-1 rounded-full font-bold uppercase tracking-wide">
               {selectedAthlete.status}
             </span>
          </div>
        </div>

        {/* DROP ZONE */}
        <div 
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          className="flex-1 bg-white rounded-2xl border-2 border-dashed border-slate-300 p-6 overflow-y-auto transition-colors hover:border-blue-400 hover:bg-blue-50"
        >
          {program[selectedAthlete.id]?.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 pointer-events-none">
              <Dumbbell size={48} className="mb-4 opacity-20" />
              <p className="text-lg font-medium">Drag drills here to build the workout</p>
            </div>
          ) : (
            <div className="space-y-3">
              {program[selectedAthlete.id].map((item, index) => (
                <div key={item.instanceId} className="group flex items-center justify-between bg-white border border-slate-200 p-4 rounded-xl shadow-sm hover:shadow-md transition-all">
                  <div className="flex items-center">
                    <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-bold mr-4 text-sm">
                      {index + 1}
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-800">{item.name}</h3>
                      <span className="text-xs text-slate-500 bg-slate-100 px-2 py-0.5 rounded">{item.category}</span>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <span className="text-sm font-mono text-slate-500">{item.duration}</span>
                    <button 
                      onClick={() => removeDrill(item.instanceId)}
                      className="text-slate-300 hover:text-red-500 transition-colors"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Right Column: The Library (Draggable) */}
      <div className="w-80 bg-white border-l border-slate-200 flex flex-col h-full shadow-xl z-10">
        <div className="p-6 border-b border-slate-100">
          <h3 className="font-bold text-lg text-slate-800">Drill Library</h3>
          <p className="text-xs text-slate-400">Drag to program</p>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-3 hide-scroll">
          {DRILL_DATABASE.map(drill => (
            <div
              key={drill.id}
              draggable
              onDragStart={(e) => handleDragStart(e, drill)}
              className="cursor-move bg-slate-50 p-4 rounded-lg border border-slate-200 hover:border-blue-500 hover:shadow-md transition-all group active:cursor-grabbing"
            >
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs font-bold text-blue-600 uppercase">{drill.category}</span>
                <GripVertical size={16} className="text-slate-300 group-hover:text-blue-400" />
              </div>
              <h4 className="font-bold text-slate-700">{drill.name}</h4>
              <p className="text-xs text-slate-500 mt-1">{drill.duration}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  // ATHLETE VIEW: The "App" experience
  const AthleteInterface = () => (
    <div className="flex-1 bg-gray-50 h-screen flex justify-center overflow-y-auto">
      <div className="w-full max-w-md bg-white shadow-2xl min-h-screen">
        {/* Mobile Header */}
        <div className="bg-blue-600 text-white p-6 pb-12 rounded-b-3xl shadow-lg relative z-10">
          <div className="flex justify-between items-center mb-6">
            <span className="text-blue-200 text-sm font-semibold">Welcome back,</span>
            <div className="w-8 h-8 bg-blue-400 rounded-full"></div>
          </div>
          <h1 className="text-3xl font-bold">{selectedAthlete.name}</h1>
          <p className="opacity-80">Let's get better today.</p>
        </div>

        {/* The Program Card */}
        <div className="-mt-8 px-6 pb-10">
          <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
            <div className="bg-gray-50 p-4 border-b border-gray-100 flex justify-between items-center">
              <span className="font-bold text-gray-700">Today's Plan</span>
              <span className="text-xs text-gray-400">{new Date().toLocaleDateString()}</span>
            </div>

            {program[selectedAthlete.id]?.length === 0 ? (
              <div className="p-10 text-center text-gray-400">
                <p>Rest Day. No drills assigned.</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {program[selectedAthlete.id].map((item) => (
                  <div key={item.instanceId} className="p-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                    <div className="flex items-center gap-4">
                      <button 
                        onClick={() => toggleComplete(item.instanceId)}
                        className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                          item.completed 
                          ? 'bg-green-500 border-green-500' 
                          : 'border-gray-300'
                        }`}
                      >
                        {item.completed && <CheckCircle size={14} className="text-white" />}
                      </button>
                      <div className={item.completed ? 'opacity-40 line-through' : ''}>
                        <h4 className="font-bold text-gray-800">{item.name}</h4>
                        <p className="text-xs text-gray-500">{item.duration} • {item.category}</p>
                      </div>
                    </div>
                    <PlayCircle size={20} className="text-blue-500 cursor-pointer hover:text-blue-600" />
                  </div>
                ))}
              </div>
            )}
          </div>
          
          {/* Upload Button */}
          <button className="w-full mt-6 bg-black text-white py-4 rounded-xl font-bold shadow-lg hover:scale-[1.02] transition-transform flex items-center justify-center gap-2">
             Upload Video Analysis
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen w-screen overflow-hidden font-sans">
      <Sidebar />
      {viewMode === 'coach' ? <CoachInterface /> : <AthleteInterface />}
    </div>
  );
}