import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FileText, UploadCloud, CheckCircle2, Clock, Sparkles } from "lucide-react";

const initialAssignments = [
  { id: 1, title: "Design & Analysis of Algorithms - Lab 4", deadline: "Dec 18, 2026", status: "pending" },
  { id: 2, title: "Cryptography & RSA Implementation", deadline: "Dec 21, 2026", status: "pending" },
  { id: 3, title: "Visible Light Communication Report", deadline: "Dec 10, 2026", status: "submitted", file: "VLC_Report_Final.pdf" },
];

export default function StudentDashboard() {
  const [assignments, setAssignments] = useState(initialAssignments);
  const [selectedId, setSelectedId] = useState(1);
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);

  const handleFileUpload = (file) => {
    if (!file) return;
    setUploading(true);
    setTimeout(() => {
      setAssignments((prev) =>
        prev.map((item) =>
          item.id === selectedId ? { ...item, status: "submitted", file: file.name } : item
        )
      );
      setUploading(false);
    }, 1100);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white p-6 md:p-10">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-wrap items-center justify-between gap-4 mb-8"
        >
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              Student Workspace <Sparkles className="w-5 h-5 text-indigo-400" />
            </h1>
            <p className="text-slate-400 text-sm">Select an assignment and drop your PDF below</p>
          </div>
        </motion.div>

        <div className="grid md:grid-cols-5 gap-6">
          {/* Staggered Assignment List */}
          <div className="md:col-span-3 space-y-3">
            {assignments.map((item, index) => {
              const isSelected = item.id === selectedId;
              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1, type: "spring", stiffness: 260, damping: 24 }}
                  whileHover={{ scale: 1.015 }}
                  onClick={() => setSelectedId(item.id)}
                  className={`cursor-pointer p-4 rounded-2xl border transition-all ${
                    isSelected
                      ? "bg-indigo-950/40 border-indigo-500 shadow-lg shadow-indigo-500/10"
                      : "bg-slate-900/70 border-slate-800 hover:border-slate-700"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div className="p-2.5 rounded-xl bg-slate-800 text-indigo-400 mt-0.5">
                        <FileText className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-sm md:text-base">{item.title}</h3>
                        <p className="text-xs text-slate-400 mt-1">Due: {item.deadline}</p>
                        {item.file && (
                          <p className="text-xs text-emerald-400 mt-1">Attached: {item.file}</p>
                        )}
                      </div>
                    </div>

                    {/* Animated Status Pill */}
                    {item.status === "submitted" ? (
                      <motion.span
                        initial={{ scale: 0.8 }}
                        animate={{ scale: 1 }}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Submitted
                      </motion.span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-500/15 text-amber-300 border border-amber-500/30">
                        <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
                        Pending
                      </span>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Interactive PDF Upload Dropzone */}
          <div className="md:col-span-2">
            <motion.label
              animate={{
                scale: isDragging ? 1.03 : 1,
                borderColor: isDragging ? "#818CF8" : "#334155",
              }}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                handleFileUpload(e.dataTransfer.files[0]);
              }}
              className="h-full min-h-[260px] flex flex-col items-center justify-center text-center p-6 rounded-2xl border-2 border-dashed bg-slate-900/60 hover:bg-slate-900 cursor-pointer transition-colors"
            >
              <input
                type="file"
                accept="application/pdf"
                className="hidden"
                onChange={(e) => handleFileUpload(e.target.files[0])}
              />

              <AnimatePresence mode="wait">
                {uploading ? (
                  <motion.div
                    key="uploading"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    className="w-full space-y-3"
                  >
                    <Clock className="w-10 h-10 text-indigo-400 mx-auto animate-spin" />
                    <p className="text-sm font-medium">Encrypting & Uploading PDF...</p>
                    <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: "0%" }}
                        animate={{ width: "100%" }}
                        transition={{ duration: 1 }}
                        className="bg-indigo-500 h-full"
                      />
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="idle"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="space-y-3"
                  >
                    <motion.div
                      animate={{ y: isDragging ? -8 : [0, -4, 0] }}
                      transition={{ duration: 2, repeat: Infinity }}
                      className="w-14 h-14 rounded-2xl bg-indigo-600/20 text-indigo-400 flex items-center justify-center mx-auto"
                    >
                      <UploadCloud className="w-7 h-7" />
                    </motion.div>
                    <div>
                      <p className="text-sm font-semibold">Drop your PDF assignment here</p>
                      <p className="text-xs text-slate-400 mt-1">or click to browse (PDF only, max 10MB)</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.label>
          </div>
        </div>
      </div>
    </div>
  );
}