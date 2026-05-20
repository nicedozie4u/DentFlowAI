// agents/CommunicationAgent.js
class CommunicationAgent {
  constructor(db) {
    this.db = db;
  }

  async sendAppointmentReminder() {
    try {
      // Simulate checking for appointments in next 24 hours
      const reminders = [
        { patient: "Aisha Mohammed", appointment: "2026-05-21T10:00:00", type: "Cleaning" },
        { patient: "Emmanuel Okafor", appointment: "2026-05-22T14:30:00", type: "Consultation" }
      ];

      reminders.forEach(reminder => {
        const message = `Reminder: Your ${reminder.type} appointment is tomorrow at ${new Date(reminder.appointment).toLocaleTimeString()}.`;
        console.log(`📧 [CommunicationAgent] SMS/Email sent to ${reminder.patient}: ${message}`);
        
        this.log('CommunicationAgent', `Sent reminder to ${reminder.patient} for ${reminder.type}`);
      });

      return { success: true, sent: reminders.length };
    } catch (error) {
      console.error('Communication Agent Error:', error);
      throw new Error('Failed to send reminders');
    }
  }

  async handleMissedAppointment(patientId, appointmentId) {
    try {
      const action = `Missed appointment detected. Auto-scheduling follow-up.`;
      
      this.log('CommunicationAgent', action);
      console.log(`⚠️ [CommunicationAgent] Missed Appointment #${appointmentId} - Task created for front desk`);

      // Suggest reschedule
      return {
        message: "Patient notified. AI has offered 3 alternative slots.",
        suggestedSlots: ["2026-05-23T09:00", "2026-05-23T11:30", "2026-05-24T14:00"]
      };
    } catch (error) {
      console.error('Missed Appointment Handler Error:', error);
      throw new Error('Failed to process missed appointment');
    }
  }

  async sendPostOpInstructions(procedureType) {
    try {
      const instructions = {
        'Extraction': "Avoid rinsing for 24 hours. Take prescribed painkillers. Apply ice pack.",
        'Root Canal': "Do not chew on treated side for 2 hours. Contact us if swelling increases.",
        'Cleaning': "Mild sensitivity is normal for 24-48 hours."
      };

      const msg = instructions[procedureType] || "Follow standard post-procedure care.";
      console.log(`📄 [CommunicationAgent] Post-op instructions sent for ${procedureType}`);

      this.log('CommunicationAgent', `Sent post-op instructions for ${procedureType}`);

      return msg;
    } catch (error) {
      console.error('Post-op Instructions Error:', error);
    }
  }

  log(action, details) {
    this.db.run(`INSERT INTO agent_logs (agentName, action, details) VALUES (?, ?, ?)`,
      ['CommunicationAgent', action, details]);
  }
}

module.exports = CommunicationAgent;