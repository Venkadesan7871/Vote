import React, { useEffect, useState } from "react";
import "./VoteResults.css";

const VoteResults = () => {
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
    ])

    useEffect(() => {
        fetch('http://localhost:5001/votes')
            .then(res => res.json())
            .then(data => {
                setCandidate(data);
            })
            .catch(err => {
                console.log(err);
            });
    }, [])

  // Sort candidates by votes descending
  const sortedCandidates = [...candidates].sort((a, b) => b.vote - a.vote);

  // Add place and difference
  const enhancedCandidates = sortedCandidates.map((candidate, idx) => {
    const place = idx + 1;
    let difference = null;
    if (idx > 0) {
      difference = sortedCandidates[idx - 1].vote - candidate.vote;
    }
    return { ...candidate, place, difference };
  });

  const totalVotes = enhancedCandidates.reduce((sum, candidate) => sum + candidate.vote, 0);

  return (
    <div className="vote-results-container">
      <h1 className="results-title">Election Results</h1>
      <div className="summary-card">
        <div className="summary-item">
          <span className="summary-label">Total Votes:</span>
          <span className="summary-value">{totalVotes.toLocaleString()}</span>
        </div>
        <div className="summary-item">
          <span className="summary-label">Leading Candidate:</span>
          <span className="summary-value">{enhancedCandidates[0].name}</span>
        </div>
        <div className="summary-item">
          <span className="summary-label">Margin:</span>
          <span className="summary-value">
            {enhancedCandidates[1] ? `${(enhancedCandidates[0].vote - enhancedCandidates[1].vote).toLocaleString()} votes` : "-"}
          </span>
        </div>
      </div>

      <div className="candidates-list">
        {enhancedCandidates.map((candidate) => (
          <div key={candidate.id} className="candidate-card">
            <div className="place-badge" style={{ backgroundColor: candidate.color }}>
              #{candidate.place}
            </div>
            <div className="candidate-info">
              <h3 className="candidate-name">{candidate.name}</h3>
              <p className="candidate-party">{candidate.party}</p>
            </div>
            <div className="vote-info">
              <div className="vote-count">
                {candidate.vote.toLocaleString()} votes
                <span className="vote-percent">
                  ({((candidate.vote / totalVotes) * 100).toFixed(1)}%)
                </span>
              </div>
              {candidate.place > 1 && (
                <div className="vote-difference">
                  -{candidate.difference.toLocaleString()} votes behind
                </div>
              )}
            </div>
            <div className="vote-bar-container">
              <div
                className="vote-bar"
                style={{
                  width: `${(candidate.vote / enhancedCandidates[0].vote) * 100}%`,
                  backgroundColor: candidate.color
                }}
              ></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default VoteResults;