import React, { useState, useEffect, useRef } from "react";
import { useApp } from "../AppContext";
import { 
  MessageSquare, 
  Plus, 
  Search, 
  Image as ImageIcon, 
  FileText, 
  Mic, 
  MicOff, 
  CornerUpLeft, 
  Paperclip, 
  Send, 
  X, 
  ShieldAlert, 
  AlertTriangle, 
  Trash2, 
  Pin, 
  Volume2, 
  Lock, 
  CheckCheck, 
  Filter, 
  Check, 
  FilePlus2,
  Users as UsersIcon,
  Flag,
  Sparkles,
  ExternalLink,
  ChevronRight,
  UserCheck,
  SendHorizontal,
  ThumbsUp,
  GraduationCap
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

// Types inside localized Messenger scope
interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: string;
  senderAvatar: string;
  text: string;
  timestamp: string; // HH:MM
  isRead?: boolean;
  replyTo?: {
    id: string;
    senderName: string;
    text: string;
  };
  attachment?: {
    name: string;
    type: "image" | "pdf" | "voice";
    url?: string;
    duration?: string; // for voice
  };
  isReported?: boolean;
  isPinned?: boolean;
}

interface ChatRoom {
  id: string;
  name: string;
  avatar: string;
  type: "direct" | "group" | "doubt";
  category: "chats" | "teachers" | "groups" | "clubs" | "parents";
  isOnline?: boolean;
  unreadCount: number;
  lastMessage: string;
  lastMessageTime: string;
  targetUserId?: string; // for direct DMs
  subjectId?: string; // for class groups & teacher chats
  pinnedMessages?: string[]; // message ids
}

interface ContactRequest {
  id: string;
  fromId: string;
  fromName: string;
  fromRole: string;
  fromAvatar: string;
  fromArkId: string;
}

export const ARKMessenger: React.FC = () => {
  const { 
    currentUser, 
    users, 
    subjects, 
    triggerPushSimulation,
    addManualNotification,
    messengerTargetId,
    messengerPreFilledText,
    clearMessengerRedirect
  } = useApp();

  // Active Tab: chats, teachers, groups, clubs, parents
  const [activeTab, setActiveTab] = useState<"chats" | "teachers" | "groups" | "clubs" | "parents">("chats");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  
  // Contacts and Requests State
  const [contactRequests, setContactRequests] = useState<ContactRequest[]>(() => {
    const saved = localStorage.getItem("ark_contact_requests");
    if (saved) return JSON.parse(saved);
    return [
      {
        id: "req-1",
        fromId: "parent1",
        fromName: "Michael Johnson",
        fromRole: "parent",
        fromAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200&auto=format&fit=crop",
        fromArkId: "PAR-00451"
      },
      {
        id: "req-2",
        fromId: "new-stu1",
        fromName: "Timothy Green",
        fromRole: "student",
        fromAvatar: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?q=80&w=200",
        fromArkId: "STU-14567"
      }
    ];
  });

  const [contactList, setContactList] = useState<string[]>(() => {
    // List of added User IDs
    const saved = localStorage.getItem("ark_contacts");
    if (saved) return JSON.parse(saved);
    // Default starting list
    return ["student1", "teacher1", "parent1", "admin1"];
  });

  // Rooms list
  const [rooms, setRooms] = useState<ChatRoom[]>(() => {
    const saved = localStorage.getItem("ark_chat_rooms");
    if (saved) return JSON.parse(saved);
    return [
      {
        id: "room-phys-class",
        name: "Grade 11 - Physics Division A",
        avatar: "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?q=80&w=200",
        type: "group",
        category: "groups",
        unreadCount: 2,
        lastMessage: "Dr. Sarah Marcus: Complete Chapter 4 Worksheet by Wednesday.",
        lastMessageTime: "08:15 AM",
        subjectId: "subj-phys"
      },
      {
        id: "room-math-class",
        name: "Grade 11 - BC Calculus",
        avatar: "https://images.unsplash.com/photo-1509228468518-180dd4864904?q=80&w=200",
        type: "group",
        category: "groups",
        unreadCount: 0,
        lastMessage: "Alex Johnson: Can someone explain how Section 3.2 converges?",
        lastMessageTime: "Yesterday",
        subjectId: "subj-math"
      },
      {
        id: "room-science-club",
        name: "🔬 Science Research Club",
        avatar: "https://images.unsplash.com/photo-1532094349884-543bc11b234d?q=80&w=200",
        type: "group",
        category: "clubs",
        unreadCount: 0,
        lastMessage: "Timothy Green: Pinned the project rubric inside shared files.",
        lastMessageTime: "07:30 AM"
      },
      {
        id: "room-debate-club",
        name: "🗣️ School Debate Assembly",
        avatar: "https://images.unsplash.com/photo-1475721027785-f74eccf877e2?q=80&w=200",
        type: "group",
        category: "clubs",
        unreadCount: 1,
        lastMessage: "Alex Johnson: Let's pick 'Artificial Intelligence Ethics' for Thursday.",
        lastMessageTime: "04:50 PM"
      },
      {
        id: "room-dm-marcus",
        name: "Dr. Sarah Marcus",
        avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=200",
        type: "direct",
        category: "teachers",
        isOnline: true,
        unreadCount: 0,
        lastMessage: "Excellent question, Alex. I uploaded the formulas checklist notes.",
        lastMessageTime: "08:44 AM",
        targetUserId: "teacher1"
      },
      {
        id: "room-parent-teacher",
        name: "Dr. Sarah Marcus (Teacher Liaison)",
        avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=200",
        type: "direct",
        category: "parents",
        isOnline: true,
        unreadCount: 0,
        lastMessage: "Alex is doing outstanding in lab measurements.",
        lastMessageTime: "Yesterday",
        targetUserId: "teacher1"
      },
      {
        id: "room-dm-admin",
        name: "Principal Arthur Pendelton",
        avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=200",
        type: "direct",
        category: "parents",
        isOnline: false,
        unreadCount: 0,
        lastMessage: "Welcome to the school interactive messaging council.",
        lastMessageTime: "3 days ago",
        targetUserId: "admin1"
      }
    ];
  });

  // Messages log
  const [messages, setMessages] = useState<Record<string, ChatMessage[]>>(() => {
    const saved = localStorage.getItem("ark_chat_messages");
    if (saved) return JSON.parse(saved);
    return {
      "room-phys-class": [
        {
          id: "m-phys-1",
          senderId: "teacher1",
          senderName: "Dr. Sarah Marcus",
          senderRole: "teacher",
          senderAvatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=200",
          text: "Welcome students to the Grade 11 Physics Division A group feed.",
          timestamp: "08:00 AM"
        },
        {
          id: "m-phys-2",
          senderId: "student1",
          senderName: "Alex Johnson",
          senderRole: "student",
          senderAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop",
          text: "Good morning Dr. Marcus! Excited for the electromagnetic induction concepts today.",
          timestamp: "08:05 AM"
        },
        {
          id: "m-phys-3",
          senderId: "teacher1",
          senderName: "Dr. Sarah Marcus",
          senderRole: "teacher",
          senderAvatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=200",
          text: "Complete Chapter 4 Worksheet by Wednesday. Remember to read the induction summary first.",
          timestamp: "08:15 AM",
          isPinned: true,
          attachment: {
            name: "Electromagnetic_Induction_Chapter_4.pdf",
            type: "pdf"
          }
        }
      ],
      "room-math-class": [
        {
          id: "m-math-1",
          senderId: "teacher1",
          senderName: "Dr. Sarah Marcus",
          senderRole: "teacher",
          senderAvatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=200",
          text: "Here is your preparation syllabus archives for BC calculus.",
          timestamp: "Yesterday",
          attachment: {
            name: "Syllabus_Exam_2026.pdf",
            type: "pdf"
          }
        },
        {
          id: "m-math-2",
          senderId: "student1",
          senderName: "Alex Johnson",
          senderRole: "student",
          senderAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop",
          text: "Can someone explain how Section 3.2 converges?",
          timestamp: "Yesterday"
        }
      ],
      "room-dm-marcus": [
        {
          id: "m-marcus-1",
          senderId: "student1",
          senderName: "Alex Johnson",
          senderRole: "student",
          senderAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop",
          text: "Hello Dr. Marcus, I was stuck on the electromagnetic flux integration notes. Could you guide me on step 3 formula limits?",
          timestamp: "08:30 AM"
        },
        {
          id: "m-marcus-2",
          senderId: "teacher1",
          senderName: "Dr. Sarah Marcus",
          senderRole: "teacher",
          senderAvatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=200",
          text: "Excellent question, Alex. I uploaded the formulas checklist notes. Integrate around the surface loop.",
          timestamp: "08:44 AM"
        }
      ],
      "room-science-club": [
        {
          id: "m-sci-1",
          senderId: "teacher1",
          senderName: "Dr. Sarah Marcus",
          senderRole: "teacher",
          senderAvatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=200",
          text: "Welcome to the Science Research Hub. Post doubts on your scientific posters here.",
          timestamp: "Yesterday"
        }
      ],
      "room-debate-club": [
        {
          id: "m-deb-1",
          senderId: "student1",
          senderName: "Alex Johnson",
          senderRole: "student",
          senderAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop",
          text: "Let's pick 'Artificial Intelligence Ethics' for Thursday. Any objections?",
          timestamp: "04:50 PM"
        }
      ],
      "room-parent-teacher": [
         {
          id: "m-parent-1",
          senderId: "parent1",
          senderName: "Michael Johnson",
          senderRole: "parent",
          senderAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200&auto=format&fit=crop",
          text: "Good morning Dr. Marcus, how well is Alex coping with lab measurement assignments?",
          timestamp: "Yesterday"
        },
        {
          id: "m-parent-2",
          senderId: "teacher1",
          senderName: "Dr. Sarah Marcus",
          senderRole: "teacher",
          senderAvatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=200",
          text: "Alex is doing outstanding in lab measurements.",
          timestamp: "Yesterday"
        }
      ]
    };
  });

  // Moderated Reports Log (Admin visible)
  const [reports, setReports] = useState<{ id: string; roomName: string; text: string; sender: string; timestamp: string }[]>([
    {
      id: "rep-1",
      roomName: "Grade 11 - BC Calculus",
      text: "Stop posting calculus memes Alex, let's stick to the topic",
      sender: "Mock User",
      timestamp: "Today 09:12 AM"
    }
  ]);

  // Input states & controls
  const [typedMessage, setTypedMessage] = useState("");
  const [replyTarget, setReplyTarget] = useState<ChatMessage | null>(null);
  const [showAddContact, setShowAddContact] = useState(false);
  const [inputArkId, setInputArkId] = useState("");
  const [addContactError, setAddContactError] = useState("");
  const [addContactSuccess, setAddContactSuccess] = useState("");
  
  // Voice messaging state simulation
  const [isRecording, setIsRecording] = useState(false);
  const [recordDuration, setRecordDuration] = useState(0);
  const [isVoiceSupported, setIsVoiceSupported] = useState(true);
  const recIntervalRef = useRef<any>(null);

  // File attachments list state
  const [showAttachmentDropdown, setShowAttachmentDropdown] = useState(false);

  // Scroll ref to auto-scroll chat
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Sync state with localStorage
  useEffect(() => {
    localStorage.setItem("ark_contact_requests", JSON.stringify(contactRequests));
  }, [contactRequests]);

  useEffect(() => {
    localStorage.setItem("ark_contacts", JSON.stringify(contactList));
  }, [contactList]);

  useEffect(() => {
    localStorage.setItem("ark_chat_rooms", JSON.stringify(rooms));
  }, [rooms]);

  useEffect(() => {
    localStorage.setItem("ark_chat_messages", JSON.stringify(messages));
  }, [messages]);

  // Handle auto-scroll
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, selectedRoomId]);

  // Handle "Ask About This" global redirects
  useEffect(() => {
    if (messengerTargetId) {
      // Find matching room or create one
      // If it looks like 'teacher1' or subject ID, resolve it
      const targetRoom = rooms.find(
        (r) => 
          r.id === messengerTargetId || 
          r.targetUserId === messengerTargetId || 
          r.subjectId === messengerTargetId
      );

      if (targetRoom) {
        setSelectedRoomId(targetRoom.id);
        setActiveTab(targetRoom.category);
        if (messengerPreFilledText) {
          setTypedMessage(messengerPreFilledText);
        }
      } else {
        // Create an on-demand DM or group chat room
        const matchedUser = users.find((u) => u.id === messengerTargetId || u.arkId === messengerTargetId);
        if (matchedUser) {
          const newRoomId = "room-dm-" + matchedUser.id;
          const isGrp = matchedUser.role === "teacher" ? "teachers" : "chats";
          const newRoom: ChatRoom = {
            id: newRoomId,
            name: matchedUser.name,
            avatar: matchedUser.avatar,
            type: "direct",
            category: matchedUser.role === "teacher" ? "teachers" : "chats",
            isOnline: true,
            unreadCount: 0,
            lastMessage: messengerPreFilledText || "Started a workspace doubt consultation",
            lastMessageTime: "Just Now",
            targetUserId: matchedUser.id
          };

          setRooms((prev) => [newRoom, ...prev]);
          setMessages((prev) => ({
            ...prev,
            [newRoomId]: [
              {
                id: "m-sys-" + Date.now(),
                senderId: "system",
                senderName: "ARK Linker",
                senderRole: "system",
                senderAvatar: "",
                text: `🔒 Secure learning bridge established between you and ${matchedUser.name}.`,
                timestamp: "Now"
              }
            ]
          }));
          setSelectedRoomId(newRoomId);
          setActiveTab(newRoom.category as any);
          if (messengerPreFilledText) {
            setTypedMessage(messengerPreFilledText);
          }
        }
      }
      // Consume redirect
      clearMessengerRedirect();
    }
  }, [messengerTargetId, messengerPreFilledText]);

  // Anti-spam limiter state
  const [spamLockout, setSpamLockout] = useState(false);

  // Voice recording timer logic
  const startRecording = () => {
    setIsRecording(true);
    setRecordDuration(0);
    recIntervalRef.current = setInterval(() => {
      setRecordDuration((prev) => prev + 1);
    }, 1000);
  };

  const stopAndSendVoice = () => {
    clearInterval(recIntervalRef.current);
    setIsRecording(false);
    
    if (!selectedRoomId) return;

    const formattedDuration = `${Math.floor(recordDuration / 60)}:${(recordDuration % 60).toString().padStart(2, "0")}`;
    const newMsg: ChatMessage = {
      id: "msg-" + Date.now(),
      senderId: currentUser?.id || "student1",
      senderName: currentUser?.name || "Alex Johnson",
      senderRole: currentUser?.role || "student",
      senderAvatar: currentUser?.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200",
      text: "Voice Note",
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      attachment: {
        name: `Voice_Memo_${Date.now().toString().slice(-4)}.mp3`,
        type: "voice",
        duration: formattedDuration
      }
    };

    setMessages((prev) => ({
      ...prev,
      [selectedRoomId]: [...(prev[selectedRoomId] || []), newMsg]
    }));

    // Update last room info
    setRooms((prev) => 
      prev.map((r) => r.id === selectedRoomId ? {
        ...r,
        lastMessage: "🎤 Sent interactive audio clip (" + formattedDuration + ")",
        lastMessageTime: "Just Now"
      } : r)
    );

    triggerPushSimulation("🎙️ Voice Memo broadcasted", "Interactive audio has been successfully synchronized.");
  };

  // Send Direct Message / Group message
  const handleSendMessage = () => {
    if (!typedMessage.trim() && !isRecording || spamLockout || !selectedRoomId) return;

    // Send text message
    const msgTime = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const primaryId = currentUser?.id || "student1";

    const newMsg: ChatMessage = {
      id: "msg-" + Date.now(),
      senderId: primaryId,
      senderName: currentUser?.name || "Alex Johnson",
      senderRole: currentUser?.role || "student",
      senderAvatar: currentUser?.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200",
      text: typedMessage,
      timestamp: msgTime,
      replyTo: replyTarget ? {
        id: replyTarget.id,
        senderName: replyTarget.senderName,
        text: replyTarget.text
      } : undefined
    };

    setMessages((prev) => ({
      ...prev,
      [selectedRoomId]: [...(prev[selectedRoomId] || []), newMsg]
    }));

    // Update rooms checklist
    setRooms((prev) => 
      prev.map((r) => r.id === selectedRoomId ? {
        ...r,
        lastMessage: `${currentUser?.name || "Alex"}: ${typedMessage}`,
        lastMessageTime: msgTime
      } : r)
    );

    // Clear controls
    setTypedMessage("");
    setReplyTarget(null);

    // Simulated Teacher Auto Response for interactive learning in specific contexts
    const activeRoom = rooms.find((r) => r.id === selectedRoomId);
    if (activeRoom && activeRoom.type === "direct" && activeRoom.targetUserId === "teacher1") {
      setTimeout(() => {
        const teacherMsg: ChatMessage = {
          id: "msg-auto-" + Date.now(),
          senderId: "teacher1",
          senderName: "Dr. Sarah Marcus",
          senderRole: "teacher",
          senderAvatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=200",
          text: `Got your request! Look through Chapter 4 Notes first, or we can discuss during workshop hours tomorrow. Check the Electromagnetic files catalog!`,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
        };
        setMessages((prev) => ({
          ...prev,
          [selectedRoomId]: [...(prev[selectedRoomId] || []), teacherMsg]
        }));
        // Update room log
        setRooms((prev) => 
          prev.map((r) => r.id === selectedRoomId ? {
            ...r,
            lastMessage: `Dr. Sarah Marcus: Got your request! Look through Ch...`,
            lastMessageTime: "Just Now",
            unreadCount: r.unreadCount + 1
          } : r)
        );
        triggerPushSimulation("💬 Dynamic Teacher Reply", "Dr. Sarah Marcus sent a conceptual advice notification.");
        addManualNotification(
          "Dr. Marcus Reply",
          "Answered your student doubt regarding electromagnetic flux integration.",
          "note"
        );
      }, 3000);
    }

    // Classroom Group doubt auto-trigger
    if (activeRoom && activeRoom.id === "room-phys-class" && typedMessage.toLowerCase().includes("question")) {
      setTimeout(() => {
        const fellowStudentMsg: ChatMessage = {
          id: "msg-fellow-" + Date.now(),
          senderId: "fellow-stu",
          senderName: "Emily Ward (Classmate)",
          senderRole: "student",
          senderAvatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=200",
          text: `Use the quadratic formula, then integrate across standard boundary limits. Check the lecture notes we compiled today!`,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
        };
        setMessages((prev) => ({
          ...prev,
          [selectedRoomId]: [...(prev[selectedRoomId] || []), fellowStudentMsg]
        }));
        // Update room
        setRooms((prev) => 
          prev.map((r) => r.id === selectedRoomId ? {
            ...r,
            lastMessage: `Emily Ward: Use the quadratic formula, then integrate...`,
            lastMessageTime: "Just Now"
          } : r)
        );
        triggerPushSimulation("❓ Doubt Support active", "Your classmate posted advice about your question!");
      }, 2500);
    }

    // Safeguard spam locking
    setSpamLockout(true);
    setTimeout(() => {
      setSpamLockout(false);
    }, 1000);
  };

  // Add Contact via ARK ID
  const handleAddContact = () => {
    setAddContactError("");
    setAddContactSuccess("");
    const cleanedId = inputArkId.trim().toUpperCase();

    if (!cleanedId) {
      setAddContactError("Please specify a valid ARK ID.");
      return;
    }

    // Find if user already exists
    const matchingUser = users.find((u) => u.arkId === cleanedId);
    if (!matchingUser) {
      setAddContactError("Error: ARK ID was not located in school catalog.");
      return;
    }

    if (matchingUser.id === currentUser?.id) {
      setAddContactError("You cannot send a contact proposal to yourself.");
      return;
    }

    // Check if duplicate contact
    if (contactList.includes(matchingUser.id)) {
      setAddContactError(`You are already contacts with ${matchingUser.name}.`);
      return;
    }

    // Check if already requested
    if (contactRequests.some((r) => r.fromArkId === cleanedId)) {
      setAddContactError("This user already sent you a pending portal request! Review below.");
      return;
    }

    // Send dummy pending invitation
    setAddContactSuccess(`Proposal dispatched to ${matchingUser.name} (${cleanedId}) successfully!`);
    setInputArkId("");

    // Simulate auto-recipient acknowledgement 2s later
    setTimeout(() => {
      // automatically add to contacts in mock environment
      setContactList((prev) => [...prev, matchingUser.id]);
      
      // Auto-create chat if it doesn't exist
      const newRoomId = "room-dm-" + matchingUser.id;
      if (!rooms.some((r) => r.id === newRoomId)) {
        const newRm: ChatRoom = {
          id: newRoomId,
          name: matchingUser.name,
          avatar: matchingUser.avatar,
          type: "direct",
          category: matchingUser.role === "teacher" ? "teachers" : "chats",
          isOnline: true,
          unreadCount: 0,
          lastMessage: `${matchingUser.name} and you are now connected.`,
          lastMessageTime: "Just Now",
          targetUserId: matchingUser.id
        };
        setRooms((prev) => [newRm, ...prev]);
        setMessages((prev) => ({
          ...prev,
          [newRoomId]: [
            {
              id: "m-sys-" + Date.now(),
              senderId: "system",
              senderName: "School Server",
              senderRole: "system",
              senderAvatar: "",
              text: `✅ Invitation accepted. Secure ARK Chat is now active with ${matchingUser.name}.`,
              timestamp: "Now"
            }
          ]
        }));
      }

      triggerPushSimulation("🔒 Network request accepted", `${matchingUser.name} passed verification and joined your ARK Messenger.`);
    }, 4000);
  };

  // Accept a contact request from someone else
  const handleAcceptRequest = (req: ContactRequest) => {
    // Add to contact List
    setContactList((prev) => [...prev, req.fromId]);
    // Create direct room
    const targetRoomId = "room-dm-" + req.fromId;
    
    if (!rooms.some((r) => r.id === targetRoomId)) {
      const newRm: ChatRoom = {
        id: targetRoomId,
        name: req.fromName,
        avatar: req.fromAvatar,
        type: "direct",
        category: req.fromRole === "teacher" ? "teachers" : req.fromRole === "parent" ? "parents" : "chats",
        isOnline: true,
        unreadCount: 0,
        lastMessage: "Chat started and verified.",
        lastMessageTime: "08:15 AM",
        targetUserId: req.fromId
      };
      setRooms((prev) => [newRm, ...prev]);
      setMessages((prev) => ({
        ...prev,
        [targetRoomId]: [
          {
            id: "m-sys-" + Date.now(),
            senderId: "system",
            senderName: "Principal Admin",
            senderRole: "system",
            senderAvatar: "",
            text: `Connected with ${req.fromName} via ARK ID ${req.fromArkId}.`,
            timestamp: "Now"
          }
        ]
      }));
    }

    // Filter out request
    setContactRequests((prev) => prev.filter((r) => r.id !== req.id));
    triggerPushSimulation("🤝 Contact Connected", `Verification complete: ${req.fromName} added.`);
    setSelectedRoomId(targetRoomId);
  };

  // Reject Request
  const handleRejectRequest = (id: string) => {
    setContactRequests((prev) => prev.filter((r) => r.id !== id));
  };

  // Moderation: Pinned notice updates for teachers / admins
  const handlePinMessage = (msg: ChatMessage) => {
    if (!selectedRoomId) return;
    
    setRooms((prev) => 
      prev.map((r) => {
        if (r.id === selectedRoomId) {
          const already = r.pinnedMessages || [];
          if (already.includes(msg.id)) {
            // Unpin
            return { ...r, pinnedMessages: already.filter((id) => id !== msg.id) };
          } else {
            // Pin
            return { ...r, pinnedMessages: [...already, msg.id] };
          }
        }
        return r;
      })
    );

    setMessages((prev) => {
      const active = prev[selectedRoomId] || [];
      return {
        ...prev,
        [selectedRoomId]: active.map((m) => m.id === msg.id ? { ...m, isPinned: !m.isPinned } : m)
      };
    });

    triggerPushSimulation("📌 Pin updated", "Important message anchored to discussion board header.");
  };

  // Report message to administrators
  const handleReportMessage = (msg: ChatMessage) => {
    if (!selectedRoomId) return;

    setMessages((prev) => {
      const active = prev[selectedRoomId] || [];
      return {
        ...prev,
        [selectedRoomId]: active.map((m) => m.id === msg.id ? { ...m, isReported: true } : m)
      };
    });

    const activeRoom = rooms.find((r) => r.id === selectedRoomId);
    const newReport = {
      id: "rep-" + Date.now(),
      roomName: activeRoom?.name || "Classroom Feed",
      text: msg.text,
      sender: msg.senderName,
      timestamp: "Just Now"
    };

    setReports((prev) => [newReport, ...prev]);
    triggerPushSimulation("⚠️ Message Reported", "Administration was flagged to evaluate communication compliance standards safely.");
  };

  // Moderate Delete Message (Admin or Teacher Role Only)
  const handleDeleteReportedMessage = (reportId: string) => {
    setReports((prev) => prev.filter((r) => r.id !== reportId));
    triggerPushSimulation("🧹 Action Completed", "Inappropriate materials wiped from central repository.");
  };

  const handlePurgeMessage = (msgId: string) => {
    if (!selectedRoomId) return;
    setMessages((prev) => {
      const list = prev[selectedRoomId] || [];
      return {
        ...prev,
        [selectedRoomId]: list.filter((m) => m.id !== msgId)
      };
    });
    triggerPushSimulation("🗑️ Chat Moderated", "Teacher removed message.");
  };

  // Preset file attachment dispatch helper
  const handleSendAttachment = (type: "image" | "pdf", name: string) => {
    if (!selectedRoomId) return;
    setShowAttachmentDropdown(false);

    const msgTime = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const newMsg: ChatMessage = {
      id: "msg-" + Date.now(),
      senderId: currentUser?.id || "student1",
      senderName: currentUser?.name || "Alex Johnson",
      senderRole: currentUser?.role || "student",
      senderAvatar: currentUser?.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200",
      text: `Sent document file: ${name}`,
      timestamp: msgTime,
      attachment: {
        name,
        type
      }
    };

    setMessages((prev) => ({
      ...prev,
      [selectedRoomId]: [...(prev[selectedRoomId] || []), newMsg]
    }));

    setRooms((prev) => 
      prev.map((r) => r.id === selectedRoomId ? {
        ...r,
        lastMessage: `${currentUser?.name || "Alex Johnson"} shared ${name}`,
        lastMessageTime: msgTime
      } : r)
    );

    triggerPushSimulation("📂 Material Broadcasted", `${name} added successfully.`);
  };

  // Filtered Room List
  const filteredRooms = rooms.filter((room) => {
    // 1. Check tab category
    const matchesTab = room.category === activeTab;
    // 2. Search query matches name or last message
    const matchesSearch = room.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          room.lastMessage.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTab && matchesSearch;
  });

  const activeRoom = rooms.find((r) => r.id === selectedRoomId);
  const activeRoomMessages = selectedRoomId ? (messages[selectedRoomId] || []) : [];
  const pinnedList = activeRoomMessages.filter((m) => m.isPinned);

  // Role check permissions
  const isTeacher = currentUser?.role === "teacher";
  const isAdmin = currentUser?.role === "admin";
  const canModerate = isTeacher || isAdmin;

  // Let's create helper cards for Zweifel / Academic doubts
  const doubtSamples = [
    { title: "Can someone explain electromagnetic flux?", category: "Physics", doubt: "I am struggling to integrate step 3 formula values." },
    { title: "BC Calculus convergence test doubt?", category: "Math", doubt: "Is the Ratio Test preferred over comparison tests here?" },
    { title: "Science club lab safety worksheet guidance?", category: "General", doubt: "Are double-insulated materials mandatory?" }
  ];

  return (
    <div className="bg-slate-50 dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800/80 shadow-xl overflow-hidden flex flex-col h-[740px]" id="ark-messenger-portal">
      
      {/* HEADER SECTION WITH USER ARK CREDIT */}
      <div className="bg-slate-905 bg-indigo-900 dark:bg-slate-950 p-4 border-b border-indigo-950/40 relative flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-indigo-500/10 rounded-xl text-indigo-300">
            <MessageSquare className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-base font-black text-white flex items-center gap-2">
              ARK Messenger
              <span className="text-[9px] uppercase tracking-widest font-mono bg-rose-500 text-white font-black px-1.5 py-0.5 rounded-md animate-pulse">
                INTRANET FORWARD
              </span>
            </h1>
            <p className="text-[11px] text-slate-300 font-medium">Secure School-wide Enterprise Chat Ecosystem</p>
          </div>
        </div>

        {/* SELF ARK ID BADGE */}
        <div className="bg-indigo-950 dark:bg-slate-900 px-3.5 py-1.5 rounded-xl border border-indigo-500/30 flex items-center gap-2.5 text-right">
          <div className="hidden sm:block">
            <span className="text-[9px] text-indigo-400 font-bold block leading-none font-mono">MY SECURE ARK ID</span>
            <span className="text-xs text-white uppercase font-black tracking-wide font-mono mt-0.5 block">
              {currentUser?.arkId || "STU-10234"}
            </span>
          </div>
          <img 
            src={currentUser?.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200"} 
            alt="My Avatar" 
            className="w-8 h-8 rounded-lg outline font-bold outline-indigo-500/30 shrink-0 object-cover"
          />
        </div>
      </div>

      {/* CORE WORKSPACE SPLITTER */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* LEFT BAR: CONTACTS, TABS AND SEARCH */}
        <div className="w-full md:w-80 border-r border-slate-200 dark:border-slate-805 bg-white dark:bg-slate-950 flex flex-col shrink-0">
          
          {/* SEARCH & ADD CONTACT ACTION */}
          <div className="p-3 border-b border-slate-100 dark:border-slate-900 flex flex-col gap-2 bg-slate-50/50 dark:bg-slate-950">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search dialogue, groups, clubs..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-slate-100 dark:bg-slate-900 border-none rounded-2xl text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:ring-1 focus:ring-indigo-500 font-medium outline-none"
              />
            </div>

            <button
              onClick={() => setShowAddContact(!showAddContact)}
              className="w-full bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 text-white font-bold py-2 px-3 rounded-2xl text-xs flex items-center justify-center gap-2 shadow-sm transition-all shadow-indigo-200 dark:shadow-none"
              id="action-btn-add-contact"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Network Contact via ARK ID
            </button>
          </div>

          {/* ADD CONTACT POPUP DRAWER */}
          <AnimatePresence>
            {showAddContact && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="border-b border-slate-150 dark:border-slate-900 bg-indigo-50/50 dark:bg-slate-900/40 p-3 overflow-hidden"
              >
                <div className="flex items-center justify-between mb-1.5">
                  <h4 className="text-xs font-black text-indigo-900 dark:text-indigo-400 uppercase tracking-wide">Enter ARK Directory Address</h4>
                  <button onClick={() => setShowAddContact(false)}>
                    <X className="h-3.5 w-3.5 text-slate-400 hover:text-red-500" />
                  </button>
                </div>
                
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="e.g. TCH-00012 or STU-14567"
                    value={inputArkId}
                    onChange={(e) => setInputArkId(e.target.value)}
                    className="flex-1 text-xs px-3 py-2 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white font-mono placeholder-slate-400 outline-none"
                  />
                  <button
                    onClick={handleAddContact}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-3 py-2 rounded-xl flex items-center gap-1 shrink-0"
                    id="submit-contact-ark"
                  >
                    <SendHorizontal className="h-3 w-3" /> Save
                  </button>
                </div>

                {addContactError && <p className="text-[10px] text-red-500 font-bold mt-1.5">{addContactError}</p>}
                {addContactSuccess && <p className="text-[10px] text-green-600 dark:text-green-400 font-bold mt-1.5">{addContactSuccess}</p>}
                
                <p className="text-[9px] text-slate-400 mt-2 font-mono">
                  💡 Hint: Teachers have prefix TCH, parents PAR, students STU. Try searching for "TCH-00012" or "PAR-00451".
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* TAB BAR NAVIGATION */}
          <div className="grid grid-cols-5 border-b border-slate-100 dark:border-slate-900 text-[10px] font-bold text-center text-slate-500 dark:text-slate-400 shrink-0">
            <button
              onClick={() => setActiveTab("chats")}
              className={`py-3.5 transition-colors border-b-2 flex flex-col items-center gap-1 font-extrabold ${
                activeTab === "chats" 
                  ? "border-indigo-600 text-indigo-600 dark:text-indigo-400 bg-indigo-50/10 dark:bg-slate-900/30" 
                  : "border-transparent hover:text-slate-800 dark:hover:text-white hover:bg-slate-50"
              }`}
            >
              <MessageSquare className="h-4 w-4" />
              <span>Chats</span>
            </button>
            <button
              onClick={() => setActiveTab("teachers")}
              className={`py-3.5 transition-colors border-b-2 flex flex-col items-center gap-1 font-extrabold ${
                activeTab === "teachers" 
                  ? "border-indigo-600 text-indigo-600 dark:text-indigo-400 bg-indigo-50/10 dark:bg-slate-900/30" 
                  : "border-transparent hover:text-slate-800 dark:hover:text-white hover:bg-slate-50"
              }`}
            >
              <UsersIcon className="h-4 w-4" />
              <span>Teachers</span>
            </button>
            <button
              onClick={() => setActiveTab("groups")}
              className={`py-3.5 transition-colors border-b-2 flex flex-col items-center gap-1 font-extrabold ${
                activeTab === "groups" 
                  ? "border-indigo-600 text-indigo-600 dark:text-indigo-400 bg-indigo-50/10 dark:bg-slate-900/30" 
                  : "border-transparent hover:text-slate-800 dark:hover:text-white hover:bg-slate-50"
              }`}
            >
              <GraduationCap className="h-4 w-4" />
              <span>Classes</span>
            </button>
            <button
              onClick={() => setActiveTab("clubs")}
              className={`py-3.5 transition-colors border-b-2 flex flex-col items-center gap-1 font-extrabold ${
                activeTab === "clubs" 
                  ? "border-indigo-600 text-indigo-600 dark:text-indigo-400 bg-indigo-50/10 dark:bg-slate-900/30" 
                  : "border-transparent hover:text-slate-800 dark:hover:text-white hover:bg-slate-50"
              }`}
            >
              <Sparkles className="h-4 w-4" />
              <span>Clubs</span>
            </button>
            <button
              onClick={() => setActiveTab("parents")}
              className={`py-3.5 transition-colors border-b-2 flex flex-col items-center gap-1 font-extrabold ${
                activeTab === "parents" 
                  ? "border-indigo-600 text-indigo-600 dark:text-indigo-400 bg-indigo-50/10 dark:bg-slate-900/30" 
                  : "border-transparent hover:text-slate-800 dark:hover:text-white hover:bg-slate-50"
              }`}
            >
              <UsersIcon className="h-4 w-4" />
              <span>Parents</span>
            </button>
          </div>

          {/* CONVERSATIONS LIST */}
          <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-900">
            
            {/* INCOMING PENDING DIRECTORY DISPATCHED NOTIFICATIONS LIST */}
            {contactRequests.length > 0 && (
              <div className="p-3 bg-indigo-50/40 dark:bg-indigo-950/20">
                <span className="text-[9px] font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-wider block mb-1">
                  🔑 Direct Network Request ({contactRequests.length})
                </span>
                <div className="space-y-2">
                  {contactRequests.map((req) => (
                    <div key={req.id} className="bg-white dark:bg-slate-900 p-2.5 rounded-xl border border-indigo-100 dark:border-indigo-950/60 shadow-sm flex items-center justify-between gap-1">
                      <div className="flex items-center gap-2 min-w-0">
                        <img src={req.fromAvatar} alt="" className="w-7 h-7 rounded-full object-cover shrink-0" />
                        <div className="min-w-0">
                          <h5 className="text-[11px] font-bold text-slate-800 dark:text-white truncate">{req.fromName}</h5>
                          <p className="text-[9px] font-mono text-slate-400 uppercase">{req.fromArkId} • {req.fromRole}</p>
                        </div>
                      </div>
                      <div className="flex gap-1 shrink-0">
                        <button
                          onClick={() => handleAcceptRequest(req)}
                          className="p-1 bg-green-500 hover:bg-green-600 text-white rounded-lg transition-colors"
                          title="Verify Approval & Connect"
                        >
                          <Check className="h-3 w-3" />
                        </button>
                        <button
                          onClick={() => handleRejectRequest(req.id)}
                          className="p-1 bg-slate-200 dark:bg-slate-850 hover:bg-red-500 hover:text-white text-slate-600 dark:text-slate-300 rounded-lg transition-colors"
                          title="Reject"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {filteredRooms.length === 0 ? (
              <div className="p-8 text-center">
                <p className="text-xs text-slate-400 dark:text-slate-550 font-medium">No conversation feeds found inside "{activeTab}".</p>
                <p className="text-[10px] text-slate-400 dark:text-slate-550 mt-1">Add colleagues using their directory ARK IDs.</p>
              </div>
            ) : (
              filteredRooms.map((room) => {
                const isSelected = selectedRoomId === room.id;
                return (
                  <button
                    key={room.id}
                    onClick={() => {
                      setSelectedRoomId(room.id);
                      // Clear unread indicator
                      setRooms((prev) => 
                        prev.map((r) => r.id === room.id ? { ...r, unreadCount: 0 } : r)
                      );
                    }}
                    className={`w-full p-3 flex gap-3 text-left transition-colors font-medium outline-none ${
                      isSelected 
                        ? "bg-slate-100 dark:bg-slate-900 border-l-4 border-indigo-600" 
                        : "hover:bg-slate-50 dark:hover:bg-slate-900/40"
                    }`}
                  >
                    <div className="relative shrink-0">
                      <img src={room.avatar} alt={room.name} className="w-10 h-10 rounded-xl object-cover" />
                      {room.isOnline && (
                        <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-550 border-2 border-white dark:border-slate-950 rounded-full" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-bold text-slate-900 dark:text-white truncate">{room.name}</h4>
                        <span className="text-[9px] text-slate-400 dark:text-slate-555 font-mono">{room.lastMessageTime}</span>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">{room.lastMessage}</p>
                    </div>

                    {room.unreadCount > 0 && (
                      <div className="shrink-0 flex items-center">
                        <span className="bg-indigo-600 text-white font-black text-[9px] px-1.5 py-0.5 rounded-full">
                          {room.unreadCount}
                        </span>
                      </div>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* RIGHT SIDE: DETAILED CHAT FRAME */}
        <div className="flex-1 flex flex-col bg-slate-100 dark:bg-slate-900">
          {activeRoom ? (
            <>
              {/* CHAT RECIPIENT TITLE HEADER WITH SUB-INFO & PINNED BANNER */}
              <div className="bg-white dark:bg-slate-950 p-3.5 border-b border-slate-200 dark:border-slate-900/80 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-3 min-w-0">
                  <img src={activeRoom.avatar} alt="" className="w-9 h-9 rounded-xl object-cover" />
                  <div className="min-w-0">
                    <h3 className="text-xs font-black text-slate-900 dark:text-white truncate flex items-center gap-1.5">
                      {activeRoom.name}
                      {activeRoom.type === "group" && (
                        <span className="text-[8px] bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-400 font-bold px-1 rounded uppercase tracking-wider font-mono">
                          Group
                        </span>
                      )}
                    </h3>
                    <p className="text-[10px] text-slate-400 dark:text-slate-450 mt-0.5 font-mono">
                      {activeRoom.type === "group" ? "All Divisions authorized in this room" : "🔒 End-to-end Verified Messenger Frame"}
                    </p>
                  </div>
                </div>

                {/* MODERATOR CONTROL INDICATOR */}
                <div className="flex items-center gap-2">
                  {canModerate && (
                    <span className="text-[9px] font-black uppercase font-mono tracking-wide px-2 py-1 bg-rose-500/10 text-rose-500 dark:text-rose-450 rounded-lg flex items-center gap-1.5">
                      <ShieldAlert className="h-3.5 w-3.5" /> Moderator Space
                    </span>
                  )}
                </div>
              </div>

              {/* ANCHORED PINNED MESSAGES CAROUSEL */}
              {pinnedList.length > 0 && (
                <div className="bg-indigo-50/85 dark:bg-slate-950/60 p-2.5 border-b border-indigo-100 dark:border-indigo-950/60 shrink-0 flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2 min-w-0 text-slate-700 dark:text-indigo-300">
                    <Pin className="h-4.5 w-4.5 text-indigo-600 dark:text-indigo-400 shrink-0 rotate-45" />
                    <div className="min-w-0">
                      <span className="font-black h-4 block text-[10px] uppercase text-indigo-700 dark:text-indigo-400">PINNED SUMMARY</span>
                      <p className="font-medium text-[11px] truncate text-slate-800 dark:text-indigo-205">
                        {pinnedList[pinnedList.length - 1].senderName}: {pinnedList[pinnedList.length - 1].text}
                      </p>
                    </div>
                  </div>
                  <span className="text-[9px] px-1 bg-indigo-600 text-white font-mono rounded">
                    {pinnedList.length} Active
                  </span>
                </div>
              )}

              {/* MESSAGES FLOW BOARD */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {activeRoomMessages.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center p-6">
                    <div className="w-12 h-12 bg-indigo-50 dark:bg-slate-850 rounded-2xl flex items-center justify-center text-indigo-500 mb-2">
                      <MessageSquare className="h-6 w-6" />
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-bold">Dialogue stream initialized.</p>
                    <p className="text-[10px] text-slate-400 mt-1">Messages sent inside are secure and archived dynamically.</p>
                  </div>
                ) : (
                  activeRoomMessages.map((msg) => {
                    const isMe = msg.senderId === (currentUser?.id || "student1");
                    const isSys = msg.senderId === "system";

                    if (isSys) {
                      return (
                        <div key={msg.id} className="flex justify-center my-2">
                          <span className="bg-indigo-50/80 dark:bg-slate-950 px-3 py-1.5 rounded-lg text-[10px] font-bold text-indigo-800 dark:text-indigo-400 font-mono tracking-wide border border-indigo-100/50 dark:border-slate-800 shadow-sm text-center">
                            {msg.text}
                          </span>
                        </div>
                      );
                    }

                    return (
                      <div key={msg.id} className={`flex items-start gap-2.5 ${isMe ? "justify-end" : "justify-start"}`}>
                        
                        {/* Avatar */}
                        {!isMe && (
                          <img src={msg.senderAvatar} alt="" className="w-8 h-8 rounded-full object-cover mt-0.5 shadow-sm shrink-0" />
                        )}

                        <div className={`max-w-[70%] flex flex-col ${isMe ? "items-end" : "items-start"}`}>
                          
                          {/* Sender tags */}
                          <div className="flex items-center gap-1.5 mb-1">
                            <span className="text-[10px] font-black text-slate-700 dark:text-slate-350">{msg.senderName}</span>
                            <span className={`text-[8px] font-black uppercase px-1 rounded ${
                              msg.senderRole === "teacher" 
                                ? "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-400" 
                                : msg.senderRole === "parent" 
                                ? "bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-450"
                                : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                            }`}>
                              {msg.senderRole}
                            </span>
                          </div>

                          {/* Message Body Container */}
                          <div className={`p-3 rounded-2xl relative shadow-sm break-words flex flex-col gap-1.5 ${
                            isMe 
                              ? "bg-indigo-650 text-white rounded-tr-none" 
                              : "bg-white dark:bg-slate-950 text-slate-900 dark:text-white rounded-tl-none border border-slate-100 dark:border-slate-850"
                          }`}
                          id={`msg-bubble-${msg.id}`}
                          >
                            {/* Pinned visual overlay */}
                            {msg.isPinned && (
                              <div className="flex items-center gap-1 text-[8px] uppercase tracking-wider font-extrabold text-amber-500 mb-0.5">
                                <Pin className="h-2.5 w-2.5 rotate-45" /> PINNED LECTURE HIGHLIGHT
                              </div>
                            )}

                            {/* Reply to visual context */}
                            {msg.replyTo && (
                              <div className={`text-[10px] p-2 rounded-lg border-l-4 mb-1.5 font-medium truncate ${
                                isMe 
                                  ? "bg-indigo-700/60 text-slate-200 border-indigo-400" 
                                  : "bg-slate-50 dark:bg-slate-900 text-slate-500 dark:text-slate-400 border-slate-300"
                              }`}>
                                <span className="font-extrabold block text-[9px] mb-0.5 uppercase">
                                  Replying to {msg.replyTo.senderName}
                                </span>
                                {msg.replyTo.text}
                              </div>
                            )}

                            {/* Message text */}
                            <p className="text-xs font-semibold leading-relaxed leading-normal">{msg.text}</p>

                            {/* Attachment Previews */}
                            {msg.attachment && (
                              <div className={`p-2 rounded-xl mt-1.5 flex items-center gap-2 border ${
                                isMe 
                                  ? "bg-indigo-700/40 border-indigo-500/30" 
                                  : "bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800"
                              }`}>
                                {msg.attachment.type === "pdf" && (
                                  <>
                                    <FileText className="h-6 w-6 text-red-500 shrink-0" />
                                    <div className="min-w-0 text-left">
                                      <span className="text-[10px] font-black truncate block text-slate-800 dark:text-white leading-none">
                                        {msg.attachment.name}
                                      </span>
                                      <span className="text-[8px] text-slate-400 uppercase font-bold tracking-wide">Worksheet Document • Click to open</span>
                                    </div>
                                  </>
                                )}
                                {msg.attachment.type === "image" && (
                                  <div className="flex flex-col gap-1">
                                    <ImageIcon className="h-6 w-6 text-sky-500 shrink-0" />
                                    <img 
                                      src="https://images.unsplash.com/photo-1635070041078-e363dbe005cb?q=80&w=300" 
                                      alt="attachment" 
                                      className="w-full max-w-[180px] h-28 object-cover rounded-lg border dark:border-slate-800" 
                                    />
                                    <span className="text-[9px] text-slate-450">{msg.attachment.name}</span>
                                  </div>
                                )}
                                {msg.attachment.type === "voice" && (
                                  <div className="flex items-center gap-2 w-full min-w-[200px]">
                                    <Volume2 className="h-5 w-5 text-indigo-500 shrink-0" />
                                    
                                    {/* Waveform layout simulation */}
                                    <div className="flex-1 flex items-center gap-0.5">
                                      <span className="h-4 w-1 bg-indigo-500 rounded-full inline-block animate-pulse" />
                                      <span className="h-6 w-1 bg-indigo-400 rounded-full inline-block" />
                                      <span className="h-3 w-1 bg-indigo-500 rounded-full inline-block" />
                                      <span className="h-5 w-1 bg-indigo-300 rounded-full inline-block" />
                                      <span className="h-7 w-1 bg-indigo-500 rounded-full inline-block animate-pulse" />
                                      <span className="h-2 w-1 bg-indigo-400 rounded-full inline-block" />
                                      <span className="h-4 w-1 bg-indigo-500 rounded-full inline-block" />
                                    </div>

                                    <span className="text-[10px] font-mono font-bold font-black shrink-0">
                                      {msg.attachment.duration || "0:12"}
                                    </span>
                                  </div>
                                )}
                              </div>
                            )}

                            {/* Message metadata / reports */}
                            <div className="flex items-center justify-end gap-1.5 mt-1.5">
                              <span className="text-[8px] font-mono text-slate-400">{msg.timestamp}</span>
                              {isMe && (
                                <CheckCheck className="h-3 w-3 text-emerald-400" />
                              )}
                            </div>

                            {/* Reporter red tag warning */}
                            {msg.isReported && (
                              <div className="text-[8px] bg-red-150 border border-red-300 text-red-700 font-extrabold px-1.5 py-0.5 rounded uppercase mt-1">
                                ⚠️ Under Admin Evaluation Review
                              </div>
                            )}
                          </div>

                          {/* ACTION MENUS (Pin, Thread Reply, Report, Moderator Delete) */}
                          <div className={`flex gap-3 justify-end items-center mt-1 text-[10px] opacity-75 hover:opacity-100 transition-opacity`}>
                            <button
                              onClick={() => setReplyTarget(msg)}
                              className="text-slate-400 hover:text-indigo-600 flex items-center gap-0.5 font-bold font-semibold"
                            >
                              <CornerUpLeft className="h-3 w-3" /> Reply
                            </button>
                            
                            {activeRoom.type === "group" && !isMe && (
                              <button
                                onClick={() => handleReportMessage(msg)}
                                className="text-slate-400 hover:text-amber-500 flex items-center gap-0.5 font-bold font-semibold"
                              >
                                <Flag className="h-3 w-3" /> Flag Report
                              </button>
                            )}

                            {canModerate && (
                              <>
                                <button
                                  onClick={() => handlePinMessage(msg)}
                                  className={`flex items-center gap-0.5 font-bold font-semibold ${msg.isPinned ? "text-amber-500" : "text-slate-400 hover:text-amber-500"}`}
                                >
                                  <Pin className="h-3 w-3 rotate-45" /> {msg.isPinned ? "Unpin" : "Pin Message"}
                                </button>

                                <button
                                  onClick={() => handlePurgeMessage(msg.id)}
                                  className="text-slate-400 hover:text-red-500 flex items-center gap-0.5 font-bold font-semibold"
                                >
                                  <Trash2 className="h-3 w-3" /> Purge
                                </button>
                              </>
                            )}
                          </div>

                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* REPLY BAR CONTEXT DRAWER */}
              {replyTarget && (
                <div className="bg-slate-200 dark:bg-slate-950 p-2.5 border-t border-slate-300 dark:border-slate-800 flex items-center justify-between gap-3 text-xs shrink-0">
                  <div className="flex items-center gap-2 min-w-0 text-slate-600 dark:text-slate-300">
                    <CornerUpLeft className="h-4 w-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
                    <div className="min-w-0">
                      <span className="font-extrabold block text-[9px] text-slate-400 uppercase">
                        REPLYING TO {replyTarget.senderName}
                      </span>
                      <p className="truncate font-semibold text-[11px]">{replyTarget.text}</p>
                    </div>
                  </div>
                  <button onClick={() => setReplyTarget(null)}>
                    <X className="h-4 w-4 text-slate-400 hover:text-slate-600" />
                  </button>
                </div>
              )}

              {/* INPUT BAR CONTROLS SPACE */}
              <div className="bg-white dark:bg-slate-950 p-3.5 border-t border-slate-200 dark:border-slate-900 shrink-0 relative">
                
                {/* Voice recording overlay */}
                {isRecording ? (
                  <div className="absolute inset-0 bg-white dark:bg-slate-950 px-4 flex items-center justify-between z-10">
                    <div className="flex items-center gap-3">
                      <span className="w-3 h-3 bg-red-500 rounded-full animate-ping shrink-0" />
                      <span className="text-xs font-bold text-red-500 font-mono tracking-wider">
                        SECURE AUDIO ENCRYPTION FEED ACTIVE • {Math.floor(recordDuration / 60)}:{(recordDuration % 60).toString().padStart(2, "0")}
                      </span>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          clearInterval(recIntervalRef.current);
                          setIsRecording(false);
                        }}
                        className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 text-slate-500 text-xs font-black px-4 py-2 rounded-xl transition-all"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={stopAndSendVoice}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black px-4 py-2 rounded-xl shadow-md transition-all flex items-center gap-1.5"
                      >
                        <SendHorizontal className="h-3.5 w-3.5" /> Stop & Embed Note
                      </button>
                    </div>
                  </div>
                ) : null}

                {/* ATTACHMENT SELECTION MENU POPUP */}
                <AnimatePresence>
                  {showAttachmentDropdown && (
                    <motion.div
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 15 }}
                      className="absolute bottom-16 left-4 bg-white dark:bg-slate-950 p-2.5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl flex flex-col gap-1.5 z-25 w-60"
                    >
                      <span className="text-[9px] font-black uppercase text-slate-400 px-2 tracking-wider">Embark Class Document</span>
                      
                      <button
                        onClick={() => handleSendAttachment("pdf", "Inductions_Experiment_Analysis.pdf")}
                        className="p-2 hover:bg-slate-50 dark:hover:bg-slate-900/40 rounded-xl text-left text-xs font-bold flex items-center gap-2.5 text-slate-800 dark:text-slate-200"
                      >
                        <FileText className="h-4.5 w-4.5 text-red-500" />
                        <span>📄 Homework Assignment.pdf</span>
                      </button>

                      <button
                        onClick={() => handleSendAttachment("pdf", "Formulaic_Sheet_Chapter_4.pdf")}
                        className="p-2 hover:bg-slate-50 dark:hover:bg-slate-900/40 rounded-xl text-left text-xs font-bold flex items-center gap-2.5 text-slate-800 dark:text-slate-200"
                      >
                        <FileText className="h-4.5 w-4.5 text-indigo-505 text-indigo-500" />
                        <span>📄 Formulaic Reference.pdf</span>
                      </button>

                      <button
                        onClick={() => handleSendAttachment("image", "Whiteboard_Review_Induction.jpg")}
                        className="p-2 hover:bg-slate-50 dark:hover:bg-slate-900/40 rounded-xl text-left text-xs font-bold flex items-center gap-2.5 text-slate-800 dark:text-slate-200"
                      >
                        <ImageIcon className="h-4.5 w-4.5 text-emerald-550" />
                        <span>📷 Lab Diagram Snapshot.jpg</span>
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setShowAttachmentDropdown(!showAttachmentDropdown)}
                    className="p-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-905 dark:bg-slate-900 text-slate-500 dark:text-slate-400 hover:text-slate-750 rounded-xl transition-all"
                    title="Attach File"
                  >
                    <Paperclip className="h-4.5 w-4.5" />
                  </button>

                  <button
                    onClick={startRecording}
                    className="p-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 text-slate-500 dark:text-slate-400 hover:text-rose-500 rounded-xl transition-all"
                    title="Record Voice Memo"
                  >
                    <Mic className="h-4.5 w-4.5" />
                  </button>

                  <input
                    type="text"
                    placeholder="Type message secure tunnel... (Press Enter to transmit)"
                    value={typedMessage}
                    onChange={(e) => setTypedMessage(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        handleSendMessage();
                      }
                    }}
                    disabled={spamLockout}
                    className="flex-1 px-4 py-2.5 bg-slate-100 dark:bg-slate-900 border-none rounded-2xl text-xs text-slate-900 dark:text-white placeholder-slate-450 focus:ring-1 focus:ring-indigo-500 font-medium outline-none"
                  />

                  <button
                    onClick={handleSendMessage}
                    disabled={spamLockout || (!typedMessage.trim() && !isRecording)}
                    className="p-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl shadow-lg transition-transform hover:scale-105"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                </div>

                <div className="flex items-center justify-between mt-2 px-1">
                  <span className="text-[9px] text-slate-400 font-mono">
                    🛡️ Secure transmission encrypted under ARK-256 standard protocols.
                  </span>
                  {spamLockout && (
                    <span className="text-[9px] text-amber-500 font-mono tracking-widest font-black uppercase animate-pulse">
                      Spam Buffer Active...
                    </span>
                  )}
                </div>

              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-8 bg-slate-50 dark:bg-slate-900/60 text-center">
              
              {/* DEFAULT WELCOME SCREEN GRID */}
              <div className="max-w-md flex flex-col items-center gap-3">
                <div className="w-16 h-16 bg-indigo-50 dark:bg-indigo-950/45 rounded-3xl flex items-center justify-center text-indigo-600 dark:text-indigo-400 mb-2">
                  <MessageSquare className="h-8 w-8" />
                </div>
                
                <h3 className="text-sm font-black text-slate-800 dark:text-white leading-tight">Welcome to ARK Messenger Workspace</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-normal">
                  You are fully authenticated in the school central communication hub. Please choose an active channel tab on the sidebar or look through doubts.
                </p>

                {/* ADVANCED ACADEMIC DOUBTS COMPARTMENT FOR QUICK QUESTIONS */}
                <div className="border border-indigo-120 dark:border-indigo-950/60 bg-white dark:bg-slate-950 p-4 rounded-3xl mt-6 text-left w-full shadow-sm">
                  <span className="text-[10px] font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-widest block mb-2 font-mono flex items-center gap-1">
                    <AlertTriangle className="h-4 w-4" /> Academic Doubt Assistance Finder
                  </span>
                  <div className="space-y-2">
                    {doubtSamples.map((sample, idx) => (
                      <div 
                        key={idx}
                        onClick={() => {
                          const destRoom = rooms.find((r) => r.id === "room-math-class" || r.id === "room-phys-class");
                          if (destRoom) {
                            setSelectedRoomId(destRoom.id);
                            setActiveTab(destRoom.category);
                            setTypedMessage(sample.doubt);
                          }
                        }}
                        className="p-2 hover:bg-slate-55 bg-slate-50 dark:bg-slate-900 hover:bg-slate-100/50 dark:hover:bg-slate-850 border border-slate-100 dark:border-slate-800/80 rounded-xl cursor-pointer transition-all flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <span className="text-[8px] font-bold px-1 py-0.5 bg-indigo-100 text-indigo-750 dark:bg-indigo-950 dark:text-indigo-300 rounded uppercase tracking-wider font-mono">
                            {sample.category}
                          </span>
                          <p className="text-[11px] font-black text-slate-800 dark:text-slate-200 mt-1 truncate">
                            {sample.title}
                          </p>
                        </div>
                        <ChevronRight className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                      </div>
                    ))}
                  </div>
                </div>

                {/* MODERATOR REPORTS FOR ADMINISTRATORS */}
                {isAdmin && (
                  <div className="border border-red-200 dark:border-red-950/60 bg-red-50/10 dark:bg-red-950/20 p-4 rounded-3xl mt-4 text-left w-full shadow-sm">
                    <span className="text-[10px] font-black text-red-600 dark:text-red-400 uppercase tracking-widest block mb-2 font-mono flex items-center gap-1.5 animate-pulse">
                      <ShieldAlert className="h-4 w-4" /> School Compliance Administration Moderator
                    </span>
                    <div className="space-y-4">
                      {reports.length === 0 ? (
                        <p className="text-[10px] text-slate-500 font-bold">Excellent! Zero chat enforcement requests active.</p>
                      ) : (
                        reports.map((rep) => (
                          <div key={rep.id} className="bg-white dark:bg-slate-950 p-3 rounded-2xl border border-red-100 dark:border-red-950 shadow-sm flex flex-col gap-2">
                            <div className="flex items-center justify-between">
                              <span className="text-[9px] font-bold bg-slate-100 text-slate-600 dark:bg-slate-850 px-1 rounded truncate">
                                {rep.roomName}
                              </span>
                              <span className="text-[9px] text-slate-400 font-mono">{rep.timestamp}</span>
                            </div>
                            <p className="text-[11px] font-semibold text-slate-800 mt-1">"{rep.text}"</p>
                            <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-900">
                              <span className="text-[9px] text-slate-400 font-mono">Flagged Sender: {rep.sender}</span>
                              <button
                                onClick={() => handleDeleteReportedMessage(rep.id)}
                                className="text-[9px] text-rose-500 font-black flex items-center gap-0.5 hover:underline"
                              >
                                <Check className="h-3.5 w-3.5" /> Resolve & Clear
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}

              </div>
            </div>
          )}
        </div>

      </div>

    </div>
  );
};
