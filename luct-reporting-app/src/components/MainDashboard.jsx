import React from "react";
import Footer from "../Footer.jsx";

const MainDashboard = () => {
    return (
        <div className="flex flex-col min-h-screen">
            <div className="flex flex-1">
                {/* Left Blue Section */}
                <div className="w-full md:w-1/2 bg-gradient-to-b from-blue-600 to-blue-800 text-white flex flex-col justify-center items-center p-10 rounded-r-[200px] md:rounded-r-[200px]">
                    <div className="text-center max-w-md">
                        {/* Logo Placeholder */}
                        <div className="mb-6">
                            <div className="w-16 h-16 bg-white rounded-full mx-auto flex items-center justify-center">
                                <span className="text-blue-600 font-bold text-xl">LUCT</span>
                            </div>
                        </div>
                        <h1 className="text-3xl md:text-4xl font-bold mb-4">
                            Welcome to LUCT Faculty Reporting Dashboard
                        </h1>
                        <p className="text-lg mb-6 opacity-90">
                            Manage your reports, performance metrics, and faculty insights.
                        </p>
                        <p className="text-base italic opacity-80">
                            "Excellence in education begins with precise reporting and dedicated faculty."
                        </p>
                    </div>
                </div>

                {/* Right Purple Section */}
                <div className="w-full md:w-1/2 bg-gradient-to-b from-purple-600 to-indigo-600 p-6 md:p-10 text-gray-800 flex flex-col">
                    {/* Top Navigation Bar */}
                    <nav className="flex flex-wrap justify-between items-center mb-8 text-white font-semibold">
                        <ul className="flex gap-4 md:gap-6">
                            <li className="hover:text-blue-300 cursor-pointer transition">Home</li>
                            <li className="hover:text-blue-300 cursor-pointer transition">Reports</li>
                            <li className="hover:text-blue-300 cursor-pointer transition">Courses</li>
                            <li className="hover:text-blue-300 cursor-pointer transition">Performance</li>
                            <li className="hover:text-blue-300 cursor-pointer transition">Settings</li>
                        </ul>
                        <button className="bg-blue-500 px-4 py-2 rounded-lg hover:bg-blue-700 transition mt-2 md:mt-0">
                            Logout
                        </button>
                    </nav>

                    {/* Welcome Message */}
                    <div className="mb-6">
                        <h2 className="text-xl font-semibold text-white">Welcome, Lecturer John</h2>
                    </div>

                    {/* Dashboard Summary Row */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                        <div className="bg-white rounded-xl p-6 shadow-md text-center hover:shadow-lg transition">
                            <h2 className="text-2xl font-bold text-blue-600">10</h2>
                            <p className="text-gray-600">Total Courses</p>
                        </div>
                        <div className="bg-white rounded-xl p-6 shadow-md text-center hover:shadow-lg transition">
                            <h2 className="text-2xl font-bold text-blue-600">23</h2>
                            <p className="text-gray-600">Reports Submitted</p>
                        </div>
                        <div className="bg-white rounded-xl p-6 shadow-md text-center hover:shadow-lg transition">
                            <h2 className="text-2xl font-bold text-blue-600">150</h2>
                            <p className="text-gray-600">Students Managed</p>
                        </div>
                        <div className="bg-white rounded-xl p-6 shadow-md text-center hover:shadow-lg transition">
                            <h2 className="text-2xl font-bold text-blue-600">5</h2>
                            <p className="text-gray-600">Notifications</p>
                        </div>
                    </div>

                    {/* Main Content Area */}
                    <div className="bg-white rounded-2xl shadow-lg flex-1 p-6 md:p-8">
                        <h3 className="text-2xl font-semibold mb-6 text-blue-600">
                            Dashboard Overview
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="bg-gray-50 p-6 rounded-lg shadow-sm text-center hover:shadow-md transition">
                                <h4 className="font-semibold text-gray-700 mb-2">Performance Chart</h4>
                                <div className="h-32 bg-gray-200 rounded flex items-center justify-center">
                                    <span className="text-gray-500">Chart Placeholder</span>
                                </div>
                            </div>
                            <div className="bg-gray-50 p-6 rounded-lg shadow-sm text-center hover:shadow-md transition">
                                <h4 className="font-semibold text-gray-700 mb-2">Report Overview</h4>
                                <div className="h-32 bg-gray-200 rounded flex items-center justify-center">
                                    <span className="text-gray-500">Chart Placeholder</span>
                                </div>
                            </div>
                        </div>
                        {/* Quick Links Section */}
                        <div className="mt-6">
                            <h4 className="text-lg font-semibold text-gray-700 mb-4">Quick Links</h4>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <button className="bg-blue-100 text-blue-600 p-4 rounded-lg hover:bg-blue-200 transition">
                                    Submit Report
                                </button>
                                <button className="bg-blue-100 text-blue-600 p-4 rounded-lg hover:bg-blue-200 transition">
                                    View Courses
                                </button>
                                <button className="bg-blue-100 text-blue-600 p-4 rounded-lg hover:bg-blue-200 transition">
                                    Performance Metrics
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Footer */}
            <Footer />
        </div>
    );
};

export default MainDashboard;
