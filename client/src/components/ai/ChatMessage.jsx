import React from 'react';
import { Bot, User } from 'lucide-react';
import ClassificationCard from './ClassificationCard';

export default function ChatMessage({
  msg,
  originalStudentText,
  departments,
  onCreateTicket,
  creatingTicketId
}) {
  const isStudent = msg.sender === 'student';

  return (
    <div className={`flex gap-3 ${isStudent ? 'justify-end' : 'justify-start'}`}>
      {!isStudent && (
        <div className="w-8 h-8 rounded-xl bg-navy-900 text-white flex items-center justify-center shrink-0 mt-1 shadow-sm">
          <Bot className="w-4 h-4 text-emerald-400" />
        </div>
      )}

      <div className={`max-w-2xl w-full ${isStudent ? 'flex flex-col items-end' : ''}`}>
        <div
          className={`rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm ${
            isStudent
              ? 'bg-navy-900 text-white rounded-tr-sm max-w-lg'
              : 'bg-white border border-slate-200 text-slate-800 rounded-tl-sm'
          }`}
        >
          <p className="whitespace-pre-wrap">{msg.message}</p>
        </div>

        {!isStudent && msg.classification && (
          <ClassificationCard
            classification={msg.classification}
            linkedTicketCode={msg.linkedTicketCode}
            departments={departments}
            creating={creatingTicketId === msg.id}
            onCreateTicket={(selectedDept) =>
              onCreateTicket({
                chatMessageId: msg.id,
                classification: msg.classification,
                originalMessage: originalStudentText || msg.message,
                overrideDepartment: selectedDept
              })
            }
          />
        )}
      </div>

      {isStudent && (
        <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0 mt-1 border border-emerald-200">
          <User className="w-4 h-4" />
        </div>
      )}
    </div>
  );
}
