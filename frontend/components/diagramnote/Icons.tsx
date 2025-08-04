import React from 'react';

// Re-using icons where appropriate to maintain style consistency
export { FolderIcon, ChevronDownIcon, ChevronRightIcon, PencilIcon, TrashIcon, MenuIcon, XIcon } from '../tasknote/Icons';

export const DiagramIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M10 3a1 1 0 00-1 1v1.586l-2.293-2.293a1 1 0 00-1.414 1.414L7.586 7H6a1 1 0 00-1 1v4a1 1 0 001 1h1.586l-2.293 2.293a1 1 0 101.414 1.414L9 14.414V16a1 1 0 102 0v-1.586l2.293 2.293a1 1 0 001.414-1.414L12.414 13H14a1 1 0 001-1V8a1 1 0 00-1-1h-1.586l2.293-2.293a1 1 0 00-1.414-1.414L11 5.586V4a1 1 0 00-1-1z" clipRule="evenodd" />
    </svg>
);

export const SquareIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 4H5a2 2 0 00-2 2v12a2 2 0 002 2h14a2 2 0 002-2V6a2 2 0 00-2-2h-4" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 2v10" />
    </svg>
);


export const HandIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.042 21.672L13.684 16.6m0 0l-2.51 2.225.569-9.47 5.227 7.917-3.286-.672zm-7.518-.267A8.25 8.25 0 1120.25 10.5M8.288 14.212A5.25 5.25 0 1117.25 10.5" />
    </svg>
);

export const CursorArrowIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.5l6.75 6.75v-4.5h4.5v-6h-4.5v-4.5L3 13.5z" />
    </svg>
);

export const ColorSwatchIcon = () => (
     <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25zm0 4.5a.75.75 0 00-.75.75v3.75a.75.75 0 001.5 0V7.5a.75.75 0 00-.75-.75z" />
        <path d="M12 15a.75.75 0 01.75.75v.008a.75.75 0 01-1.5 0V15.75a.75.75 0 01.75-.75z" />
        <path d="M7.5 12a.75.75 0 01.75-.75h3.75a.75.75 0 010 1.5H8.25a.75.75 0 01-.75-.75z" />
     </svg>
);