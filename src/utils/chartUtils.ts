export function generateStatusCounts(tickets: any[]): Record<string, number> {
  const statusCounts: Record<string, number> = {
    Open: 0,
    "In Progress": 0,
    Closed: 0,
  };

  for (const ticket of tickets) {
    // Handle both string and object status formats
    const status = (ticket.status?.toLowerCase() || "").trim();
    
    // Normalize status values - check multiple variations
    if (status === "open" || status === "opened") {
      statusCounts.Open++;
    } else if (
      status === "in-progress" || 
      status === "in_progress" || 
      status === "pending" ||
      status === "in progress" ||
      status === "inprogress"
    ) {
      statusCounts["In Progress"]++;
    } else if (
      status === "closed" || 
      status === "close" ||
      status === "resolved" ||
      status === "completed"
    ) {
      statusCounts.Closed++;
    } else {
      // If status doesn't match, log it for debugging but don't count it
      console.warn("Unknown ticket status:", ticket.status, "for ticket:", ticket.id);
    }
  }

  // Return object for StatusChart component - always return all statuses
  return statusCounts;
}

export function generateAgentLoad(tickets: any[]): { agent: string; tickets: number }[] {
  const agentLoad: Record<string, number> = {};

  for (const ticket of tickets) {
    // Check multiple possible field names for assigned agent
    const agent = ticket.assigned_to_name || ticket.assigned_to || ticket.assignedTo || "Unassigned";
    agentLoad[agent] = (agentLoad[agent] || 0) + 1;
  }

  // Return array for AgentLoadChart component with correct field names
  return Object.entries(agentLoad)
    .map(([agent, count]) => ({
      agent: agent,
      tickets: count,
    }))
    .sort((a, b) => b.tickets - a.tickets);
}
