const base = { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true }

export const SearchIcon = (p) => (
  <svg {...base} {...p}><circle cx="11" cy="11" r="6.5" /><path d="m20 20-4.2-4.2" /></svg>
)
export const BagIcon = (p) => (
  <svg {...base} {...p}><path d="M5 8h14l-1 12H6L5 8Z" /><path d="M9 8V6.5a3 3 0 0 1 6 0V8" /></svg>
)
export const CloseIcon = (p) => (
  <svg {...base} {...p}><path d="M6 6l12 12M18 6 6 18" /></svg>
)
export const PlusIcon = (p) => (
  <svg {...base} {...p}><path d="M12 5v14M5 12h14" /></svg>
)
export const MenuIcon = (p) => (
  <svg {...base} {...p}><path d="M4 9h16M4 15h16" /></svg>
)
export const InstagramIcon = (p) => (
  <svg {...base} {...p}><rect x="3.5" y="3.5" width="17" height="17" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.2" cy="6.8" r=".6" fill="currentColor" /></svg>
)
export const ThreadsIcon = (p) => (
  <svg {...base} {...p}><circle cx="12" cy="12" r="8.5" /><path d="M15 11.2c-.4-2-1.8-2.9-3.4-2.9-2 0-3.2 1.4-3.2 3.6S9.6 15.6 12 15.6c2.6 0 3.6-1.6 3.6-3.4" /></svg>
)
export const WhatsappIcon = (p) => (
  <svg {...base} {...p}><path d="M4.5 19.5 5.7 16A8 8 0 1 1 8.6 18.6Z" /><path d="M9.3 8.6c.2-.4.6-.4.8 0l.6 1.3c.1.3 0 .6-.2.8l-.4.4c.5 1 1.3 1.8 2.3 2.3l.4-.4c.2-.2.5-.3.8-.2l1.3.6c.4.2.4.6 0 .8-1 .9-2.2.9-3.8-.2a8.6 8.6 0 0 1-2.4-2.4c-1-1.6-1-2.8.6-3Z" /></svg>
)
export const UserIcon = (p) => (
  <svg {...base} {...p}><circle cx="12" cy="8.5" r="3.5" /><path d="M5 20c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5" /></svg>
)
export const HeartIcon = ({ filled, ...p }) => (
  <svg {...base} {...p}><path d="M12 19.5S4.5 15 4.5 9.6A3.9 3.9 0 0 1 12 7.8a3.9 3.9 0 0 1 7.5 1.8C19.5 15 12 19.5 12 19.5Z" fill={filled ? 'currentColor' : 'none'} /></svg>
)
export const SendIcon = (p) => (
  <svg {...base} {...p}><path d="M5 12h13M13 6.5 18.5 12 13 17.5" /></svg>
)
export const socialIcons = { instagram: InstagramIcon, threads: ThreadsIcon, whatsapp: WhatsappIcon }
