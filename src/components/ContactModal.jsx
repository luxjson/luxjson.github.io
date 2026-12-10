import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ArrowRight, RefreshCw } from 'lucide-react';
import emailjs from '@emailjs/browser';
import useDialogAccessibility from '../hooks/useDialogAccessibility';

const iconBase = { strokeWidth: 2.5, 'aria-hidden': true };
const REQUEST_TIMEOUT_MS = 15000;

// The EmailJS public key is intended for browser use. Keep the service/template
// configurable at build time so deployments can rotate them without code edits.
const EMAILJS_SERVICE = import.meta.env.VITE_EMAILJS_SERVICE_ID || 'service_2agyezv';
const EMAILJS_TEMPLATE = import.meta.env.VITE_EMAILJS_TEMPLATE_ID || 'template_keoux04';
const EMAILJS_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY || '-7mi-fOFqFgasG8qS';

export default function ContactModal({ isOpen, onClose, t }) {
  const form = useRef();
  const dialogRef = useRef(null);
  const [statusKey, setStatusKey] = useState('');
  const timeoutRef = useRef(null);
  const requestTimeoutRef = useRef(null);
  const requestIdRef = useRef(0);
  const sendingRef = useRef(false);

  const closeModal = () => {
    requestIdRef.current += 1;
    sendingRef.current = false;
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (requestTimeoutRef.current) clearTimeout(requestTimeoutRef.current);
    timeoutRef.current = null;
    requestTimeoutRef.current = null;
    setStatusKey('');
    onClose();
  };

  useDialogAccessibility({ isOpen, dialogRef, onClose: closeModal });

  useEffect(() => () => {
    requestIdRef.current += 1;
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (requestTimeoutRef.current) clearTimeout(requestTimeoutRef.current);
  }, []);

  useEffect(() => {
    if (isOpen) return;

    // Cleanup only: all user-facing close actions go through closeModal so the
    // request and visible status are reset before the parent closes the dialog.
    requestIdRef.current += 1;
    sendingRef.current = false;
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (requestTimeoutRef.current) clearTimeout(requestTimeoutRef.current);
    timeoutRef.current = null;
    requestTimeoutRef.current = null;
  }, [isOpen]);

  const sendEmail = (event) => {
    event.preventDefault();
    if (sendingRef.current || !form.current) return;

    sendingRef.current = true;
    const requestId = ++requestIdRef.current;
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (requestTimeoutRef.current) clearTimeout(requestTimeoutRef.current);
    timeoutRef.current = null;
    setStatusKey('chatSending');

    requestTimeoutRef.current = setTimeout(() => {
      if (requestIdRef.current !== requestId) return;

      requestIdRef.current += 1;
      requestTimeoutRef.current = null;
      sendingRef.current = false;
      setStatusKey('chatError');
      timeoutRef.current = setTimeout(() => {
        setStatusKey('');
        timeoutRef.current = null;
      }, 3000);
    }, REQUEST_TIMEOUT_MS);

    emailjs
      .sendForm(EMAILJS_SERVICE, EMAILJS_TEMPLATE, form.current, EMAILJS_KEY)
      .then(() => {
        if (requestIdRef.current !== requestId) return;
        if (requestTimeoutRef.current) clearTimeout(requestTimeoutRef.current);
        requestTimeoutRef.current = null;
        sendingRef.current = false;
        setStatusKey('chatSent');
        timeoutRef.current = setTimeout(() => {
          closeModal();
          form.current?.reset();
          timeoutRef.current = null;
        }, 2000);
      })
      .catch(() => {
        if (requestIdRef.current !== requestId) return;
        if (requestTimeoutRef.current) clearTimeout(requestTimeoutRef.current);
        requestTimeoutRef.current = null;
        sendingRef.current = false;
        setStatusKey('chatError');
        timeoutRef.current = setTimeout(() => {
          setStatusKey('');
          timeoutRef.current = null;
        }, 3000);
      });
  };

  const isBusy = statusKey === 'chatSending' || statusKey === 'chatSent';

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            key="overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeModal}
            className="sh-modal-overlay"
            aria-hidden="true"
          />
          <motion.div
            key="modal"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="sh-chat-modal"
            ref={dialogRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label={t('chatTitle')}
          >
            <div className="sh-modal-header">
              <h2>{t('chatTitle')}</h2>
              <button onClick={closeModal} className="sh-close-btn" aria-label={t('close')}>
                <X {...iconBase} size={22} />
              </button>
            </div>

            <form ref={form} onSubmit={sendEmail} className="sh-modal-form">
              <div className="sh-input-group">
                <label className="fix" htmlFor="cm-name">{t('chatName')}</label>
                <input
                  type="text"
                  id="cm-name"
                  name="user_name"
                  placeholder={t('chatPlaceholderName')}
                  required
                  autoComplete="name"
                />
              </div>
              <div className="sh-input-group">
                <label className="fix" htmlFor="cm-email">{t('chatEmail')}</label>
                <input
                  type="email"
                  id="cm-email"
                  name="user_email"
                  placeholder={t('chatEmailPlaceholder')}
                  required
                  autoComplete="email"
                />
              </div>
              <div className="sh-input-group">
                <label className="fix" htmlFor="cm-subject">{t('chatSubject')}</label>
                <input
                  type="text"
                  id="cm-subject"
                  name="subject"
                  placeholder={t('chatPlaceholderSubject')}
                  required
                />
              </div>
              <div className="sh-input-group">
                <label className="fix" htmlFor="cm-message">{t('chatMessage')}</label>
                <textarea
                  id="cm-message"
                  name="message"
                  placeholder={t('chatPlaceholderMsg')}
                  rows="5"
                  required
                />
              </div>

              <div className="sh-modal-footer">
                <span className="sr-only" role="status" aria-live="polite" aria-atomic="true">
                  {statusKey ? t(statusKey) : ''}
                </span>
                <button type="submit" className="sh-submit-pill" disabled={isBusy}>
                  <span>{statusKey ? t(statusKey) : t('chatSend')}</span>
                  <div className="sh-circle-icon">
                    {statusKey === 'chatSending' ? (
                      <RefreshCw
                        {...iconBase}
                        size={18}
                        style={{ animation: 'spin 1s linear infinite' }}
                      />
                    ) : (
                      <ArrowRight {...iconBase} size={18} />
                    )}
                  </div>
                </button>
              </div>
            </form>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
