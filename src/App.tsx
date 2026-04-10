import React, { useState } from 'react';
import Layout from './components/Layout';
import RealtimeDashboard from './components/RealtimeDashboard';
import HistoryDashboard from './components/HistoryDashboard';
import ConfigPanel from './components/ConfigPanel';

export default function App() {
  const [activeTab, setActiveTab] = useState<'realtime' | 'history'>('realtime');

  const renderContent = () => {
    switch (activeTab) {
      case 'realtime':
        return <RealtimeDashboard />;
      case 'history':
        return <HistoryDashboard />;
      default:
        return <RealtimeDashboard />;
    }
  };

  return (
    <Layout activeTab={activeTab} onTabChange={setActiveTab}>
      {renderContent()}
    </Layout>
  );
}
