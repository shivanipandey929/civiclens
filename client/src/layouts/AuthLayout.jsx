import React from 'react';
import { Outlet } from 'react-router-dom';

const AuthLayout = () => {
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#EAF2FF] via-[#F4F8FE] to-[#F8FAFC]">
      <Outlet />
    </div>
  );
};

export default AuthLayout;