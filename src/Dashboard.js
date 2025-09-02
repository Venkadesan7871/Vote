import { use, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function Dashboard() {
    const navigate = useNavigate(); // 🔹 Important: define navigate
    const [candidates, setCandidate] = useState([
        {
            id: 1,
            name: "John Smith",
            vote: 12500,
            party: "Progress Party",
            color: "#4CAF50"
        },
        {
            id: 2,
            name: "Sarah Johnson",
            vote: 11800,
            party: "Unity Alliance",
            color: "#2196F3",
        },
        {
            id: 3,
            name: "Michael Chen",
            vote: 9750,
            party: "Future Forward",
            color: "#FFC107",
        },
        {
            id: 4,
            name: "Emily Wilson",
            vote: 8200,
            party: "Green Movement",
            color: "#8BC34A",
        },
        {
            id: 5,
            name: "David Brown",
            vote: 7600,
            party: "Traditional Values",
            color: "#F44336",
        }
    ]);

    const [updates, setUpdates] = useState({});

    const handleInputChange = (id, value) => {
        setUpdates((prev) => ({ ...prev, [id]: value }));
    };

    const handleUpdateAll = async () => {
        const newData = candidates.map((item) => ({
            ...item,
            vote: updates[item.id] ? Number(updates[item.id]) + item.vote : item.vote,
        }));

        try {
            // Backend ku POST panna
            const res = await fetch("http://localhost:5001/update-votes", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(newData), // send updated data
            });

            const result = await res.json();
            console.log("Server response:", result);

            // UI la update panna
            setCandidate(newData);
            setUpdates({});
        } catch (err) {
            console.error("Error updating votes:", err);
        }
    };




    useEffect(() => {
        fetch("http://localhost:5001/dashboard-data", { credentials: "include" })
            .then(res => res.json())
            .then(data => {
                if (!data.success) navigate("/"); // not logged in -> redirect
            })
            .catch(err => {
                console.error("Error fetching dashboard data:", err);
                navigate("/"); // error case la kuda login ku
            });
    }, [navigate]);


    const handleLogout = async () => {
        try {
            const res = await fetch("http://localhost:5001/logout", {
                method: "POST",
                credentials: "include",
            });
            const data = await res.json();
            if (data.success) {
                navigate("/"); // logout success -> login page
            }
        } catch (error) {
            console.error("Logout failed", error);
        }
    };
    useEffect(() => {
        fetch('http://localhost:5001/votes')
            .then(res => res.json())
            .then(data => {
                setCandidate(data);
            })
            .catch(err => {
                console.log(err);
            });
    }, []);
    console.log(candidates, 'canditate');

    return (
        <div>
            <h1 style={{ textAlign: 'center' }}>Welcome to Dashboard 🎉</h1>
            <div className="p-6 flex flex-col items-center">
                <h1 className="text-2xl font-bold mb-4">Voting Table</h1>
                <table className="table-auto border-collapse border border-gray-400 shadow-lg rounded-xl overflow-hidden">
                    <thead className="bg-gray-800 text-white">
                        <tr>
                            <th className="px-4 py-2 border border-gray-400">ID</th>
                            <th className="px-4 py-2 border border-gray-400">Name</th>
                            <th className="px-4 py-2 border border-gray-400">Current Votes</th>
                            <th className="px-4 py-2 border border-gray-400">Update</th>
                        </tr>
                    </thead>
                    <tbody>
                        {candidates.map((candidate) => (
                            <tr key={candidate.id} className="hover:bg-gray-100">
                                <td className="px-4 py-2 border border-gray-400 text-center">
                                    {candidate.id}
                                </td>
                                <td className="px-4 py-2 border border-gray-400">
                                    <span
                                        className="px-2 py-1 rounded text-white"
                                        style={{ backgroundColor: candidate.color }}
                                    >
                                        {candidate.name}
                                    </span>
                                </td>
                                <td className="px-4 py-2 border border-gray-400 text-center">
                                    {candidate.vote}
                                </td>
                                <td className="px-4 py-2 border border-gray-400 text-center">
                                    <input
                                        type="number"
                                        value={updates[candidate.id] || ""}
                                        onChange={(e) =>
                                            handleInputChange(candidate.id, e.target.value)
                                        }
                                        className="border rounded px-2 py-1 w-24"
                                        placeholder="New votes"
                                    />
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                <button
                    onClick={handleUpdateAll}
                    className="mt-4 bg-blue-600 text-white px-6 py-2 rounded-lg shadow hover:bg-blue-700 transition"
                >
                    Update All
                </button>
            </div>
            {/* <button onClick={handleLogout}>Logout</button> */}
        </div>
    );
}

export default Dashboard;
