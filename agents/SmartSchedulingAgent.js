// agents/SmartSchedulingAgent.js
class SmartSchedulingAgent {
  constructor(db) {
    this.db = db;
    this.procedureDurations = {
      'Cleaning': 30, 'Consultation': 30,
      'Filling': 45, 'Extraction': 60,
      'Crown': 90, 'Root Canal': 90,
      'Emergency': 20
    };
  }

  async suggestSlots(procedureType, preferredDentistId = 1, patientId = null) {
    try {
      const duration = this.procedureDurations[procedureType] || 45;
      const suggestions = [];

      // Business hours: 8:00 - 17:00
      const baseDate = new Date();
      baseDate.setDate(baseDate.getDate() + 1); // start from tomorrow

      for (let i = 0; i < 3; i++) {
        const date = new Date(baseDate);
        date.setDate(date.getDate() + i);
        
        const hour = i === 0 ? 9 : (i === 1 ? 11 : 14);
        const startTime = `${date.toISOString().split('T')[0]}T${hour.toString().padStart(2, '0')}:00:00`;
        
        suggestions.push({
          startTime,
          endTime: new Date(new Date(startTime).getTime() + duration * 60000).toISOString(),
          dentistId: preferredDentistId,
          reason: `AI Recommended - ${duration} min slot with preferred dentist`
        });
      }

      this.log('SmartSchedulingAgent', `Generated ${suggestions.length} slots for ${procedureType}`);
      return suggestions;
    } catch (error) {
      console.error('Scheduling Agent Error:', error);
      throw new Error('Failed to generate scheduling suggestions');
    }
  }

  log(action, details) {
    this.db.run(`INSERT INTO agent_logs (agentName, action, details) VALUES (?, ?, ?)`,
      ['SmartSchedulingAgent', action, details]);
  }
}

module.exports = SmartSchedulingAgent;