'use client';

import React from 'react';
import { 
  X, 
  Send, 
  Mail, 
  MessageSquare, 
  MessageSquareText, 
  Loader2, 
  Info, 
  Trash2, 
  Upload, 
  FileText, 
  AlertTriangle,
  Undo2,
  Redo2,
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Highlighter,
  AlignLeft,
  Paperclip,
  Link,
  Video,
  Sparkles,
  Mic,
  Sun,
  Smile,
  Printer,
  ChevronDown,
  ArrowDown,
  AlertCircle
} from 'lucide-react';
import { useLeadStore } from '@/store/useLeadStore';
import { useTemplateStore } from '@/store/useTemplateStore';

interface BulkCommunicationDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  selectedLeadIds: string[];
  onConnectorError?: (connector: string, message: string) => void;
  onSuccess: () => void;
}

type ChannelType = 'EMAIL' | 'SMS' | 'WHATSAPP';

export function BulkCommunicationDrawer({ isOpen, onClose, selectedLeadIds, onConnectorError, onSuccess }: BulkCommunicationDrawerProps) {
  const [channel, setChannel] = React.useState<ChannelType>('EMAIL');
  const [subject, setSubject] = React.useState('');
  const [message, setMessage] = React.useState('');
  const [selectedTemplateName, setSelectedTemplateName] = React.useState('');
  const [imageUrl, setImageUrl] = React.useState<string | null>(null);
  const [isUploading, setIsUploading] = React.useState(false);
  const [isSending, setIsSending] = React.useState(false);

  // CC and BCC additional recipients for Email
  const [ccActive, setCcActive] = React.useState(false);
  const [bccActive, setBccActive] = React.useState(false);
  const [ccValue, setCcValue] = React.useState('');
  const [bccValue, setBccValue] = React.useState('');

  // Email Attachments list
  const [uploadedAttachments, setUploadedAttachments] = React.useState<Array<{ filename: string; filenameInStorage: string; size?: number; type?: string }>>([]);

  // Importance setting for Email ('high' | 'normal' | 'low')
  const [importance, setImportance] = React.useState<'normal' | 'high' | 'low'>('normal');

  // Toolbar settings
  const [fontFamily, setFontFamily] = React.useState('Aptos');
  const [fontSize, setFontSize] = React.useState('12');

  // Rich Text Editor State and Refs
  const editorRef = React.useRef<HTMLDivElement>(null);
  const lastHtmlRef = React.useRef('');

  // Connector configuration status
  const [connectors, setConnectors] = React.useState<Record<string, { configured: boolean }>>({});
  const [checkingConnectors, setCheckingConnectors] = React.useState(false);

  const { bulkSendCommunication, uploadMedia, uploadAttachment, leads } = useLeadStore();
  const { templates, fetchTemplates } = useTemplateStore();

  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const attachmentInputRef = React.useRef<HTMLInputElement>(null);
  const selectedLeads = leads.filter(l => selectedLeadIds.includes(l.id));

  // Fetch connector configurations and templates
  const fetchConnectorStatus = async () => {
    setCheckingConnectors(true);
    try {
      const token = localStorage.getItem('centracrm_token');
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/tenant/connectors/status`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setConnectors(data.connectors || {});
      }
    } catch (err) {
      console.error('Failed to fetch connector status:', err);
    } finally {
      setCheckingConnectors(false);
    }
  };

  React.useEffect(() => {
    if (isOpen) {
      fetchTemplates();
      fetchConnectorStatus();
      setTimeout(() => {
        try {
          document.execCommand('styleWithCSS', false, 'true');
        } catch (e) {
          console.warn('styleWithCSS is not supported:', e);
        }
      }, 100);
    }
  }, [isOpen, fetchTemplates]);

  // Reset fields on channel change
  React.useEffect(() => {
    setMessage('');
    setSubject('');
    setSelectedTemplateName('');
    setImageUrl(null);
    setCcActive(false);
    setBccActive(false);
    setCcValue('');
    setBccValue('');
    setUploadedAttachments([]);
    setImportance('normal');
  }, [channel]);

  // Filter templates based on channel
  const filteredTemplates = templates.filter(t => t.channel === channel);

  // Check if active channel is configured
  const isChannelConfigured = () => {
    if (checkingConnectors) return true; // prevent flash
    if (channel === 'EMAIL') return !!connectors.smtp?.configured;
    if (channel === 'SMS') return !!connectors.twilio?.configured;
    if (channel === 'WHATSAPP') return !!connectors.meta?.configured;
    return false;
  };

  const getMissingConnectorName = () => {
    if (channel === 'EMAIL') return 'SMTP Email';
    if (channel === 'SMS') return 'Twilio (SMS)';
    if (channel === 'WHATSAPP') return 'Meta (WhatsApp)';
    return '';
  };

  const handleSend = async () => {
    if (!isChannelConfigured()) return;
    const isTemplateOnly = selectedTemplateName !== '';
    if (!isTemplateOnly && !message.trim()) return;
    if (channel === 'EMAIL' && !subject.trim()) return;
    if (selectedLeadIds.length === 0) return;
    
    setIsSending(true);
    const result = await bulkSendCommunication({
      leadIds: selectedLeadIds,
      channel,
      subject: channel === 'EMAIL' ? subject : undefined,
      message,
      imageUrl: channel === 'WHATSAPP' && imageUrl ? imageUrl : undefined,
      templateName: selectedTemplateName || undefined,
      cc: channel === 'EMAIL' && ccValue.trim() ? ccValue.trim() : undefined,
      bcc: channel === 'EMAIL' && bccValue.trim() ? bccValue.trim() : undefined,
      attachments: channel === 'EMAIL' && uploadedAttachments.length > 0 ? uploadedAttachments : undefined
    });
    setIsSending(false);

    if (result && result.success) {
      onSuccess();
      onClose();
      setMessage('');
      setSubject('');
      setImageUrl(null);
      setSelectedTemplateName('');
      setCcValue('');
      setBccValue('');
      setUploadedAttachments([]);
    } else if (result && result.connectorError) {
      onConnectorError?.(result.connector, result.error);
      onClose();
    }
  };

  const handleTemplateChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const templateIdOrName = e.target.value;
    setSelectedTemplateName(templateIdOrName);
    
    if (templateIdOrName) {
      const template = templates.find(t => t.name === templateIdOrName || t.id === templateIdOrName);
      if (template) {
        setMessage(template.content);
        if (channel === 'EMAIL' && template.subject) {
          setSubject(template.subject);
        }
      }
    } else {
      setMessage('');
      setSubject('');
    }
  };

  // WhatsApp media upload
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const url = await uploadMedia(file);
    setIsUploading(false);

    if (url) {
      setImageUrl(url);
    }
  };

  // Email attachments upload
  const handleAttachmentUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploading(true);
    const newAttachments = [...uploadedAttachments];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      try {
        const result = await uploadAttachment(file);
        if (result) {
          newAttachments.push({
            filename: result.filename,
            filenameInStorage: result.filenameInStorage,
            size: file.size,
            type: file.type
          });
        }
      } catch (err) {
        console.error('Failed to upload file:', file.name, err);
      }
    }

    setUploadedAttachments(newAttachments);
    setIsUploading(false);
    if (attachmentInputRef.current) {
      attachmentInputRef.current.value = '';
    }
  };

  const handleRemoveAttachment = (index: number) => {
    setUploadedAttachments(prev => prev.filter((_, i) => i !== index));
  };

  const handleEditorChange = () => {
    if (editorRef.current) {
      const html = editorRef.current.innerHTML;
      lastHtmlRef.current = html;
      setMessage(html);
    }
  };

  // Sync state to the contentEditable div when updated from templates or outside sources
  React.useEffect(() => {
    if (editorRef.current && message !== lastHtmlRef.current) {
      editorRef.current.innerHTML = message;
      lastHtmlRef.current = message;
    }
  }, [message]);

  // Helper function to insert HTML content at the active cursor position in the editor
  const insertHTMLAtCursor = (html: string) => {
    const editor = editorRef.current;
    if (!editor) return;

    editor.focus();
    const selection = window.getSelection();
    if (!selection) return;

    let range: Range;
    if (selection.rangeCount > 0) {
      range = selection.getRangeAt(0);
    } else {
      range = document.createRange();
      range.selectNodeContents(editor);
      range.collapse(false);
    }

    range.deleteContents();

    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = html;
    
    const fragment = document.createDocumentFragment();
    let node: ChildNode | null;
    while ((node = tempDiv.firstChild)) {
      fragment.appendChild(node);
    }
    
    range.insertNode(fragment);
    
    // Move selection range cursor immediately after the inserted element
    range.collapse(false);
    selection.removeAllRanges();
    selection.addRange(range);

    handleEditorChange();
  };

  const handleBold = () => {
    document.execCommand('bold', false);
    handleEditorChange();
  };

  const handleItalic = () => {
    document.execCommand('italic', false);
    handleEditorChange();
  };

  const handleUnderline = () => {
    document.execCommand('underline', false);
    handleEditorChange();
  };

  const handleStrikethrough = () => {
    document.execCommand('strikeThrough', false);
    handleEditorChange();
  };

  const handleHighlight = () => {
    document.execCommand('hiliteColor', false, 'yellow');
    handleEditorChange();
  };

  const handleAlignment = (align: 'left' | 'center' | 'right') => {
    if (align === 'left') document.execCommand('justifyLeft', false);
    else if (align === 'center') document.execCommand('justifyCenter', false);
    else if (align === 'right') document.execCommand('justifyRight', false);
    handleEditorChange();
  };

  const handleInsertLink = () => {
    const url = prompt('Enter link URL (e.g. https://example.com):', 'https://');
    if (url) {
      document.execCommand('createLink', false, url);
      handleEditorChange();
    }
  };

  const applyFont = (font: string) => {
    setFontFamily(font);
    document.execCommand('fontName', false, font);
    handleEditorChange();
  };

  const applyFontSize = (size: string) => {
    setFontSize(size);
    let execSize = '3';
    if (size === '9') execSize = '1';
    else if (size === '10') execSize = '2';
    else if (size === '11' || size === '12') execSize = '3';
    else if (size === '14') execSize = '4';
    else if (size === '16' || size === '18') execSize = '5';
    else if (size === '24') execSize = '6';

    document.execCommand('fontSize', false, execSize);
    handleEditorChange();
  };

  const handleUndo = () => {
    document.execCommand('undo', false);
    handleEditorChange();
  };

  const handleRedo = () => {
    document.execCommand('redo', false);
    handleEditorChange();
  };

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return '';
    if (bytes < 1024) return `${bytes} B`;
    const kb = bytes / 1024;
    if (kb < 1024) return `${kb.toFixed(1)} KB`;
    const mb = kb / 1024;
    return `${mb.toFixed(1)} MB`;
  };

  if (!isOpen) return null;

  const isEmail = channel === 'EMAIL';

  return (
    <div className="fixed inset-0 z-[120] flex justify-end">
      <div 
        className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />
      
      <div 
        className={`relative w-full h-full shadow-2xl flex flex-col transition-all duration-300 rounded-l-[16px] overflow-hidden font-sans border-l ${
          isEmail 
            ? 'max-w-3xl bg-[#F9F7F4] text-[#1A1A1A] border-black/8' 
            : 'max-w-md bg-white text-[#1A1A1A] border-black/10'
        }`}
      >
        {/* OUTLOOK EMAIL COMPOSER VIEW */}
        {isEmail ? (
          <>
            {/* Outlook Top Action Bar */}
            <div className="flex items-center justify-between px-4 py-3 bg-[#F9F7F4] border-b border-black/8 shrink-0 text-[#1A1A1A] select-none">
              <div className="flex items-center gap-2">
                {/* Send split button group */}
                <div className="flex items-center">
                  <button
                    onClick={handleSend}
                    disabled={isSending || checkingConnectors || !isChannelConfigured() || !message.trim() || !subject.trim()}
                    className="h-8 px-4 bg-[#0078d4] hover:bg-[#005a9e] text-white text-xs font-bold rounded-l flex items-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                  >
                    {isSending ? <Loader2 size={13} className="animate-spin" /> : <Send size={13} />}
                    <span>Send</span>
                  </button>
                  <button
                    type="button"
                    disabled={isSending || checkingConnectors || !isChannelConfigured() || !message.trim() || !subject.trim()}
                    className="h-8 px-2 bg-[#0078d4] hover:bg-[#005a9e] text-white border-l border-[#005a9e] rounded-r flex items-center justify-center transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                    title="Send options"
                  >
                    <ChevronDown size={13} />
                  </button>
                </div>

                {/* Classification label */}
                <button 
                  type="button"
                  className="h-8 px-3 hover:bg-black/5 text-[#555] hover:text-[#1A1A1A] rounded flex items-center gap-1.5 text-xs font-semibold transition-all border border-black/8"
                >
                  <Sun size={13} className="text-[#555]" />
                  <span>No label</span>
                  <ChevronDown size={10} />
                </button>

                {/* Discard trash */}
                <button 
                  type="button"
                  onClick={() => {
                    setMessage('');
                    setSubject('');
                    setUploadedAttachments([]);
                    setCcValue('');
                    setBccValue('');
                  }}
                  title="Discard draft"
                  className="p-1.5 hover:bg-black/5 hover:text-rose-600 text-[#555] rounded transition-all border border-transparent hover:border-black/8"
                >
                  <Trash2 size={15} />
                </button>
              </div>

              <div className="flex items-center gap-2">
                {/* Close button */}
                <button
                  onClick={onClose}
                  className="p-1.5 hover:bg-black/5 text-[#555] hover:text-[#1A1A1A] rounded transition-colors"
                  title="Close drawer"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Channel Selection Tab List (Brand color style) */}
            <div className="px-4 py-2 border-b border-black/8 bg-[#F9F7F4] shrink-0">
              <div className="flex bg-black/5 p-1 rounded-xl">
                <button
                  onClick={() => setChannel('EMAIL')}
                  className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold transition-all ${
                    (channel as string) === 'EMAIL' 
                      ? 'bg-white text-gray-900 shadow-sm border border-black/5' 
                      : 'text-gray-500 hover:text-gray-900'
                  }`}
                >
                  <Mail size={14} />
                  <span>Email</span>
                </button>
                <button
                  onClick={() => setChannel('SMS')}
                  className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold transition-all ${
                    (channel as string) === 'SMS' 
                      ? 'bg-white text-gray-900 shadow-sm border border-black/5' 
                      : 'text-gray-500 hover:text-gray-900'
                  }`}
                >
                  <MessageSquare size={14} />
                  <span>SMS</span>
                </button>
                <button
                  onClick={() => setChannel('WHATSAPP')}
                  className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold transition-all ${
                    (channel as string) === 'WHATSAPP' 
                      ? 'bg-white text-gray-900 shadow-sm border border-black/5' 
                      : 'text-gray-500 hover:text-gray-900'
                  }`}
                >
                  <MessageSquare size={14} className="text-emerald-500 fill-emerald-500/10" />
                  <span>WhatsApp</span>
                </button>
              </div>
            </div>

            {/* Connection Error Banner */}
            {!checkingConnectors && !isChannelConfigured() && (
              <div className="mx-4 mt-3 bg-rose-50 border border-rose-100 rounded-[12px] p-4 flex gap-3 shadow-sm animate-in fade-in duration-200 text-rose-800">
                <AlertTriangle className="text-rose-600 shrink-0 mt-0.5" size={18} />
                <div>
                  <h4 className="text-xs font-bold text-rose-800 uppercase tracking-wider mb-1">Connector Not Configured</h4>
                  <p className="text-xs text-rose-700 leading-relaxed font-semibold">
                    Please configure the <span className="font-bold">{getMissingConnectorName()}</span> connector in <strong className="text-rose-900">Settings → Connectors</strong> to enable outbound messages on this channel.
                  </p>
                </div>
              </div>
            )}

            {/* Email Composer Fields */}
            <div className="flex flex-col border-b border-black/8 bg-[#F9F7F4] text-[#1A1A1A] shrink-0">
              {/* To Line */}
              <div className="flex items-center px-4 py-2 border-b border-black/8 min-h-[48px]">
                <button 
                  type="button" 
                  className="px-3 py-1 bg-black/5 hover:bg-black/10 text-slate-600 font-semibold rounded mr-3 transition-colors"
                >
                  To
                </button>
                <div className="flex-1 flex flex-wrap gap-1.5 py-1 max-h-24 overflow-y-auto pr-2 custom-scrollbar">
                  {selectedLeads.map(lead => (
                    <div key={lead.id} className="px-2 py-0.5 rounded-[4px] bg-white text-[#1A1A1A] border border-black/8 text-xs font-semibold flex items-center gap-1.5 shadow-sm">
                      <span>{lead.name} &lt;{lead.email}&gt;</span>
                    </div>
                  ))}
                </div>
                <div className="flex items-center gap-3 text-slate-500 text-xs font-semibold select-none ml-2">
                  <button 
                    type="button" 
                    onClick={() => setCcActive(!ccActive)} 
                    className={`hover:text-[#1A1A1A] transition-colors ${ccActive ? 'text-[#0078d4] font-bold' : ''}`}
                  >
                    Cc
                  </button>
                  <button 
                    type="button" 
                    onClick={() => setBccActive(!bccActive)} 
                    className={`hover:text-[#1A1A1A] transition-colors ${bccActive ? 'text-[#0078d4] font-bold' : ''}`}
                  >
                    Bcc
                  </button>
                </div>
              </div>

              {/* Cc Line */}
              {ccActive && (
                <div className="flex items-center px-4 py-2 border-b border-black/8 min-h-[48px] animate-in slide-in-from-top duration-150">
                  <button 
                    type="button" 
                    className="px-3 py-1 bg-black/5 hover:bg-black/10 text-slate-600 font-semibold rounded mr-3 transition-colors"
                  >
                    Cc
                  </button>
                  <input
                    type="text"
                    value={ccValue}
                    onChange={(e) => setCcValue(e.target.value)}
                    placeholder="Add CC recipients (comma-separated)..."
                    className="flex-1 bg-transparent text-xs text-[#1A1A1A] border-none outline-none placeholder-slate-400 py-1 selection:bg-[#E5DCD0] selection:text-[#1A1A1A]"
                  />
                </div>
              )}

              {/* Bcc Line */}
              {bccActive && (
                <div className="flex items-center px-4 py-2 border-b border-black/8 min-h-[48px] animate-in slide-in-from-top duration-150">
                  <button 
                    type="button" 
                    className="px-3 py-1 bg-black/5 hover:bg-black/10 text-slate-600 font-semibold rounded mr-3 transition-colors"
                  >
                    Bcc
                  </button>
                  <input
                    type="text"
                    value={bccValue}
                    onChange={(e) => setBccValue(e.target.value)}
                    placeholder="Add BCC recipients (comma-separated)..."
                    className="flex-1 bg-transparent text-xs text-[#1A1A1A] border-none outline-none placeholder-slate-400 py-1 selection:bg-[#E5DCD0] selection:text-[#1A1A1A]"
                  />
                </div>
              )}

              {/* Template Line */}
              {filteredTemplates.length > 0 && (
                <div className="flex items-center px-4 py-2 border-b border-black/8 min-h-[48px]">
                  <span className="text-slate-500 text-xs font-semibold mr-3 shrink-0">Template</span>
                  <select
                    value={selectedTemplateName}
                    onChange={handleTemplateChange}
                    className="flex-1 bg-transparent text-xs text-[#1A1A1A] border-none outline-none font-semibold cursor-pointer py-1"
                  >
                    <option value="" className="bg-white text-[#1A1A1A]">None (Custom Message)</option>
                    {filteredTemplates.map(template => (
                      <option key={template.id} value={template.name} className="bg-white text-[#1A1A1A]">
                        {template.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Subject Line */}
              <div className="flex items-center px-4 py-2 border-b border-black/8 min-h-[48px]">
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Add a subject"
                  className="w-full bg-transparent text-sm text-[#1A1A1A] font-bold border-none outline-none placeholder-slate-400 py-1 selection:bg-[#E5DCD0] selection:text-[#1A1A1A]"
                />
              </div>
            </div>

            {/* Email Composer Main Rich Editor */}
            <div className="flex-1 flex flex-col bg-[#F9F7F4] relative border-b border-black/8 overflow-hidden select-text">
              <div
                ref={editorRef}
                contentEditable
                onInput={handleEditorChange}
                onBlur={handleEditorChange}
                data-placeholder="Type your custom email message here... HTML format supported."
                className="w-full flex-1 bg-transparent text-sm text-[#1A1A1A] p-4 focus:outline-none overflow-y-auto font-sans custom-scrollbar min-h-[250px] outline-none selection:bg-[#E5DCD0] selection:text-[#1A1A1A] relative empty:before:content-[attr(data-placeholder)] empty:before:text-slate-400 empty:before:pointer-events-none"
              />
            </div>

            {/* Attachments preview list */}
            {uploadedAttachments.length > 0 && (
              <div className="px-4 py-2 bg-black/5 border-t border-black/8 flex flex-wrap gap-2 shrink-0 max-h-32 overflow-y-auto">
                {uploadedAttachments.map((att, idx) => (
                  <div 
                    key={idx} 
                    className="flex items-center gap-2 bg-white border border-black/8 rounded px-3 py-1.5 text-xs text-[#1A1A1A] max-w-[200px] shadow-sm"
                  >
                    <FileText size={15} className="text-blue-500 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="truncate font-semibold text-[11px] leading-tight" title={att.filename}>
                        {att.filename}
                      </p>
                      <span className="text-[9px] text-slate-500">
                        {formatFileSize(att.size)}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveAttachment(idx)}
                      className="text-slate-500 hover:text-rose-600 p-0.5 rounded hover:bg-black/5 transition-colors"
                      title="Remove attachment"
                    >
                      <X size={12} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Outlook Styling Toolbar */}
            <div className="bg-[#F0ECE6] border-t border-black/8 px-3 py-2 flex items-center flex-wrap gap-1 select-none text-[#555] shrink-0">
              {/* Undo/Redo */}
              <button 
                type="button" 
                onClick={handleUndo}
                onMouseDown={(e) => e.preventDefault()}
                title="Undo"
                className="p-1.5 hover:bg-black/5 hover:text-[#1A1A1A] rounded transition-colors"
              >
                <Undo2 size={15} />
              </button>
              <button 
                type="button" 
                onClick={handleRedo} 
                onMouseDown={(e) => e.preventDefault()}
                title="Redo"
                className="p-1.5 hover:bg-black/5 hover:text-[#1A1A1A] rounded transition-colors"
              >
                <Redo2 size={15} />
              </button>
              
              <div className="w-[1px] h-4 bg-black/10 mx-1" />

              {/* Font Selection */}
              <select
                value={fontFamily}
                onChange={(e) => applyFont(e.target.value)}
                className="bg-white text-xs text-[#1A1A1A] border border-black/8 rounded px-1.5 py-0.5 outline-none font-semibold cursor-pointer max-w-[90px]"
              >
                <option value="Aptos">Aptos</option>
                <option value="Segoe UI">Segoe UI</option>
                <option value="Arial">Arial</option>
                <option value="Calibri">Calibri</option>
                <option value="Georgia">Georgia</option>
                <option value="Times New Roman">Times New Roman</option>
              </select>

              {/* Font Size Selection */}
              <select
                value={fontSize}
                onChange={(e) => applyFontSize(e.target.value)}
                className="bg-white text-xs text-[#1A1A1A] border border-black/8 rounded px-1.5 py-0.5 outline-none font-semibold cursor-pointer max-w-[50px]"
              >
                <option value="9">9</option>
                <option value="10">10</option>
                <option value="11">11</option>
                <option value="12">12</option>
                <option value="14">14</option>
                <option value="16">16</option>
                <option value="18">18</option>
                <option value="24">24</option>
              </select>

              <div className="w-[1px] h-4 bg-black/10 mx-1" />

              {/* Text formatting styles */}
              <button 
                type="button" 
                onClick={handleBold} 
                onMouseDown={(e) => e.preventDefault()}
                title="Bold"
                className="p-1.5 hover:bg-black/5 hover:text-[#1A1A1A] rounded transition-colors font-bold"
              >
                <Bold size={15} />
              </button>
              <button 
                type="button" 
                onClick={handleItalic} 
                onMouseDown={(e) => e.preventDefault()}
                title="Italic"
                className="p-1.5 hover:bg-black/5 hover:text-[#1A1A1A] rounded transition-colors italic"
              >
                <Italic size={15} />
              </button>
              <button 
                type="button" 
                onClick={handleUnderline} 
                onMouseDown={(e) => e.preventDefault()}
                title="Underline"
                className="p-1.5 hover:bg-black/5 hover:text-[#1A1A1A] rounded transition-colors underline"
              >
                <Underline size={15} />
              </button>
              <button 
                type="button" 
                onClick={handleStrikethrough} 
                onMouseDown={(e) => e.preventDefault()}
                title="Strikethrough"
                className="p-1.5 hover:bg-black/5 hover:text-[#1A1A1A] rounded transition-colors line-through"
              >
                <Strikethrough size={15} />
              </button>

              {/* Highlighter */}
              <button 
                type="button" 
                onClick={handleHighlight} 
                onMouseDown={(e) => e.preventDefault()}
                title="Highlight Text"
                className="p-1.5 hover:bg-black/5 hover:text-[#1A1A1A] rounded transition-colors text-yellow-600"
              >
                <Highlighter size={15} />
              </button>

              {/* Alignment */}
              <button 
                type="button" 
                onClick={() => handleAlignment('center')} 
                onMouseDown={(e) => e.preventDefault()}
                title="Center Align"
                className="p-1.5 hover:bg-black/5 hover:text-[#1A1A1A] rounded transition-colors"
              >
                <AlignLeft size={15} />
              </button>

              <div className="w-[1px] h-4 bg-black/10 mx-1" />

              {/* Paperclip upload trigger */}
              <button 
                type="button" 
                onClick={() => attachmentInputRef.current?.click()}
                onMouseDown={(e) => e.preventDefault()}
                title="Attach Files"
                className="p-1.5 hover:bg-black/5 hover:text-blue-600 rounded transition-colors text-blue-500 relative"
              >
                <Paperclip size={15} />
                {isUploading && (
                  <span className="absolute inset-0 flex items-center justify-center bg-[#F0ECE6]/80 rounded">
                    <Loader2 size={10} className="animate-spin text-[#1A1A1A]" />
                  </span>
                )}
              </button>

              <input
                type="file"
                multiple
                ref={attachmentInputRef}
                onChange={handleAttachmentUpload}
                className="hidden"
              />

              {/* Link */}
              <button 
                type="button" 
                onClick={handleInsertLink} 
                onMouseDown={(e) => e.preventDefault()}
                title="Insert Link"
                className="p-1.5 hover:bg-black/5 hover:text-teal-600 rounded transition-colors text-teal-500"
              >
                <Link size={15} />
              </button>

              {/* AI Sparkles */}
              <button 
                type="button" 
                onClick={() => insertHTMLAtCursor('<b>[AI Assistant]: </b>')} 
                onMouseDown={(e) => e.preventDefault()}
                title="AI Writer helper"
                className="p-1.5 hover:bg-black/5 hover:text-purple-600 rounded transition-colors text-purple-500"
              >
                <Sparkles size={15} />
              </button>

              {/* Emoji Smile */}
              <button 
                type="button" 
                onClick={() => insertHTMLAtCursor('😊')} 
                onMouseDown={(e) => e.preventDefault()}
                title="Insert Emoji"
                className="p-1.5 hover:bg-black/5 hover:text-yellow-600 rounded transition-colors text-yellow-500"
              >
                <Smile size={15} />
              </button>

              {/* Video Meeting */}
              <button 
                type="button" 
                onClick={() => insertHTMLAtCursor('<a href="https://meet.jit.si/" style="color: #0078d4; text-decoration: underline;" target="_blank">Join Video Call</a>')} 
                onMouseDown={(e) => e.preventDefault()}
                title="Video Link"
                className="p-1.5 hover:bg-black/5 hover:text-red-600 rounded transition-colors text-red-500"
              >
                <Video size={15} />
              </button>

              <div className="w-[1px] h-4 bg-black/10 mx-1" />

              {/* Importance indicators */}
              <button 
                type="button" 
                onClick={() => {
                  setImportance('high');
                  insertHTMLAtCursor('<b>[IMPORTANT]: </b>');
                }}
                onMouseDown={(e) => e.preventDefault()}
                title="High Importance"
                className={`p-1.5 hover:bg-black/5 rounded transition-colors ${importance === 'high' ? 'text-red-600 bg-black/10' : 'text-slate-400'}`}
              >
                <AlertCircle size={15} />
              </button>
              <button 
                type="button" 
                onClick={() => {
                  setImportance('low');
                  insertHTMLAtCursor('<b>[LOW IMPORTANCE]: </b>');
                }}
                onMouseDown={(e) => e.preventDefault()}
                title="Low Importance"
                className={`p-1.5 hover:bg-black/5 rounded transition-colors ${importance === 'low' ? 'text-blue-600 bg-black/10' : 'text-slate-400'}`}
              >
                <ArrowDown size={15} />
              </button>

              {/* Printer */}
              <button 
                type="button" 
                onClick={() => window.print()} 
                onMouseDown={(e) => e.preventDefault()}
                title="Print Draft"
                className="p-1.5 hover:bg-black/5 hover:text-[#1A1A1A] rounded transition-colors"
              >
                <Printer size={15} />
              </button>
            </div>

            {/* Outlook Bottom status bar */}
            <div className="h-9 bg-[#F9F7F4] border-t border-black/8 px-4 flex items-center justify-between text-xs text-[#555] select-none shrink-0 font-sans">
              <div>Select an item to read</div>
              <div className="flex items-center gap-2 bg-[#F0ECE6] border border-black/8 rounded px-3 py-1 text-[11px] font-semibold text-[#1A1A1A]">
                <span>{subject.trim() ? subject : '(No subject)'}</span>
                <button 
                  onClick={() => {
                    setSubject('');
                    setMessage('');
                  }}
                  className="hover:text-rose-600 ml-1.5"
                >
                  <X size={10} />
                </button>
              </div>
              <div className="w-20" />
            </div>
          </>
        ) : (
          /* STANDARD SMS / WHATSAPP LIGHT-THEMED VIEW */
          <>
            {/* Drawer Header */}
            <div className="p-6 border-b border-black/10 bg-gray-50 shrink-0">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-[8px] bg-slate-900 text-white flex items-center justify-center">
                    <MessageSquareText size={20} />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-[#1A1A1A]">Quick Send</h2>
                    <p className="text-xs text-slate-500">Communicate with {selectedLeadIds.length} selected leads</p>
                  </div>
                </div>
                <button 
                  onClick={onClose}
                  className="p-2 hover:bg-gray-100 rounded-[8px] transition-colors text-slate-500 hover:text-slate-800"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Channel Tabs */}
              <div className="flex bg-gray-200/60 p-1 rounded-xl">
                <button
                  onClick={() => setChannel('EMAIL')}
                  className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold transition-all ${
                    (channel as string) === 'EMAIL' 
                      ? 'bg-white text-gray-900 shadow-sm' 
                      : 'text-gray-500 hover:text-gray-900'
                  }`}
                >
                  <Mail size={14} />
                  <span>Email</span>
                </button>
                <button
                  onClick={() => setChannel('SMS')}
                  className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold transition-all ${
                    (channel as string) === 'SMS' 
                      ? 'bg-white text-gray-900 shadow-sm' 
                      : 'text-gray-500 hover:text-gray-900'
                  }`}
                >
                  <MessageSquare size={14} />
                  <span>SMS</span>
                </button>
                <button
                  onClick={() => setChannel('WHATSAPP')}
                  className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold transition-all ${
                    (channel as string) === 'WHATSAPP' 
                      ? 'bg-white text-gray-900 shadow-sm' 
                      : 'text-gray-500 hover:text-gray-900'
                  }`}
                >
                  <MessageSquare size={14} className="text-emerald-600 fill-emerald-600/10" />
                  <span>WhatsApp</span>
                </button>
              </div>
            </div>

            {/* Drawer Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-white">
              {/* Connection Error Banner */}
              {!checkingConnectors && !isChannelConfigured() && (
                <div className="bg-rose-50 border border-rose-100 rounded-[12px] p-4 flex gap-3 shadow-sm animate-in fade-in duration-200">
                  <AlertTriangle className="text-rose-600 shrink-0 mt-0.5" size={18} />
                  <div>
                    <h4 className="text-xs font-bold text-rose-800 uppercase tracking-wider mb-1">Connector Not Configured</h4>
                    <p className="text-xs text-rose-700 leading-relaxed font-semibold">
                      Please configure the <span className="font-bold">{getMissingConnectorName()}</span> connector in <strong className="text-rose-900">Settings → Connectors</strong> to enable outbound messages on this channel.
                    </p>
                  </div>
                </div>
              )}

              {/* Personalization Info Tip */}
              <div className="bg-blue-50 border border-blue-100 rounded-[12px] p-4 flex gap-3 shadow-sm">
                <Info className="text-blue-600 shrink-0 mt-0.5" size={18} />
                <div className="text-xs text-blue-700 leading-relaxed font-medium">
                  You can personalize messages for each lead using:
                  <div className="flex flex-wrap gap-1.5 mt-2 font-mono">
                    <code className="bg-blue-100 px-1 py-0.5 rounded text-blue-800 font-bold">{"${name}"}</code>
                    <code className="bg-blue-100 px-1 py-0.5 rounded text-blue-800 font-bold">{"${email}"}</code>
                    <code className="bg-blue-100 px-1 py-0.5 rounded text-blue-800 font-bold">{"${phone}"}</code>
                    <code className="bg-blue-100 px-1 py-0.5 rounded text-blue-800 font-bold">{"${location}"}</code>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                {/* Template Selection */}
                {filteredTemplates.length > 0 && (
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Use Template</label>
                    <div className="relative">
                      <select
                        value={selectedTemplateName}
                        onChange={handleTemplateChange}
                        className="w-full h-12 bg-gray-50 border border-black/10 rounded-[8px] px-4 text-xs outline-none focus:ring-2 focus:ring-black/10 transition-all appearance-none text-[#1A1A1A] font-semibold cursor-pointer"
                      >
                        <option value="" className="bg-white">None (Custom Message)</option>
                        {filteredTemplates.map(template => (
                          <option key={template.id} value={template.name} className="bg-white text-[#1A1A1A]">
                            {template.name}
                          </option>
                        ))}
                      </select>
                      <FileText size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                    </div>
                  </div>
                )}

                {/* Message Body Field */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Message Content</label>
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={`Type your custom ${channel.toLowerCase()} content here...`}
                    className="w-full h-40 bg-gray-50 border border-black/10 rounded-[8px] p-4 text-xs outline-none focus:ring-2 focus:ring-black/10 transition-all resize-none text-[#1A1A1A] font-semibold selection:bg-[#E5DCD0] selection:text-[#1A1A1A]"
                  />
                </div>

                {/* WhatsApp Specific Image Uploader */}
                {channel === 'WHATSAPP' && (
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Attach Photo/Media (Optional)</label>
                    {!imageUrl ? (
                      <div 
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full h-24 border-2 border-dashed border-black/10 rounded-[12px] flex flex-col items-center justify-center gap-1 hover:border-black/20 hover:bg-gray-50/50 transition-all group cursor-pointer bg-gray-50/20"
                      >
                        <input 
                          type="file" 
                          ref={fileInputRef} 
                          onChange={handleFileChange} 
                          accept="image/*" 
                          className="hidden" 
                        />
                        {isUploading ? (
                          <Loader2 size={20} className="text-[#1A1A1A] animate-spin" />
                        ) : (
                          <>
                            <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center border border-black/5 group-hover:scale-105 transition-transform text-slate-400 group-hover:text-[#1A1A1A] shadow-sm">
                              <Upload size={16} />
                            </div>
                            <p className="text-[10px] text-slate-500 font-semibold">Click to upload photo</p>
                          </>
                        )}
                      </div>
                    ) : (
                      <div className="relative rounded-[12px] overflow-hidden border border-black/10 group aspect-video shadow-sm h-28 mx-auto">
                        <img src={imageUrl} alt="Upload preview" className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                          <button 
                            onClick={() => setImageUrl(null)}
                            className="p-2 bg-rose-50 text-rose-600 rounded-[8px] hover:bg-rose-100 transition-colors border border-rose-200"
                          >
                            <Trash2 size={16} />
                          </button>
                          <button 
                            onClick={() => fileInputRef.current?.click()}
                            className="p-2 bg-white text-[#1A1A1A] rounded-[8px] hover:bg-gray-100 transition-colors border border-black/10"
                          >
                            <Upload size={16} />
                          </button>
                          <input 
                            type="file" 
                            ref={fileInputRef} 
                            onChange={handleFileChange} 
                            accept="image/*" 
                            className="hidden" 
                          />
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Selected Recipients Badge List */}
                <div className="bg-gray-50 rounded-[12px] p-4 border border-black/5">
                  <h3 className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-3 ml-1">Recipients ({selectedLeads.length})</h3>
                  <div className="flex flex-wrap gap-2 max-h-36 overflow-y-auto pr-2 custom-scrollbar">
                    {selectedLeads.map(lead => (
                      <div key={lead.id} className="px-3 py-1.5 rounded-[8px] bg-white border border-black/10 text-[10px] font-bold flex items-center gap-2 shadow-sm text-[#1A1A1A]">
                        <div className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                        {lead.name}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Drawer Footer Actions */}
            <div className="p-6 border-t border-black/10 bg-gray-50 shrink-0">
              <button
                onClick={handleSend}
                disabled={isSending || checkingConnectors || !isChannelConfigured() || !message.trim()}
                className="w-full flex items-center justify-center gap-2 bg-[#1A1A1A] hover:bg-black text-[#F5F1EB] font-bold py-3 rounded-[8px] transition-all shadow-sm disabled:opacity-50 disabled:grayscale cursor-pointer text-xs"
              >
                {isSending ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    <span>Sending bulk dispatch...</span>
                  </>
                ) : (
                  <>
                    <Send size={16} />
                    <span>Send {channel === 'SMS' ? 'SMS' : 'WhatsApp'}</span>
                  </>
                )}
              </button>
              <p className="text-[10px] text-center text-slate-400 mt-4 leading-relaxed font-semibold uppercase tracking-wider">
                OUTBOUND COMMUNICATION DISPATCH ENGINE
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
