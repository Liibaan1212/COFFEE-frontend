import React from 'react';
import PageHeader from '../components/PageHeader';

export default function About() {
  return (
    <div className="fade-in">
      <PageHeader title="About" />
      <div className="glass-panel" style={{ padding: 24, marginTop: 24, minHeight: 400 }}>
        Placeholder for About
      </div>
    </div>
  );
}
