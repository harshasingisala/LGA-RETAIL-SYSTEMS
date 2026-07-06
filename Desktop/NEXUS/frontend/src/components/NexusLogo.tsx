import React from 'react';
import { Link } from 'react-router-dom';

export default function NexusLogo({ small }: { small?: boolean }) {
  return (
    <Link to="/" className={`font-serif tracking-[0.24em] ${small ? 'text-xl' : 'text-3xl'} text-white uppercase hover:opacity-90 transition-opacity`}>
      NEXUS
    </Link>
  );
}
