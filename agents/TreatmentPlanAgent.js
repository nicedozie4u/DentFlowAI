// agents/TreatmentPlanAgent.js
class TreatmentPlanAgent {
  constructor(db) {
    this.db = db;
    this.cdtMapping = {
      'caries': { code: 'D2391', cost: 150 },
      'missing': { code: 'D7210', cost: 800 },
      'filling': { code: 'D2392', cost: 180 },
      'crown': { code: 'D2740', cost: 1200 },
      'root canal': { code: 'D3330', cost: 950 }
    };
  }

  async generatePlan(patientId, conditions) {
    try {
      const plan = {
        patientId,
        procedures: [],
        totalEstimatedCost: 0,
        visitsRequired: 1,
        priority: 'medium'
      };

      conditions.forEach(cond => {
        const key = cond.condition.toLowerCase();
        const info = this.cdtMapping[key] || { code: 'D0120', cost: 100 };

        const item = {
          tooth: cond.tooth,
          condition: cond.condition,
          procedureCode: info.code,
          estimatedCost: info.cost,
          priority: cond.condition.toLowerCase().includes('pain') ? 'high' : 'medium'
        };

        plan.procedures.push(item);
        plan.totalEstimatedCost += info.cost;
      });

      if (plan.totalEstimatedCost > 2000) plan.visitsRequired = 2;

      this.log('TreatmentPlanAgent', `Generated plan for patient ${patientId} with ${plan.procedures.length} procedures`);
      return plan;
    } catch (error) {
      console.error('Treatment Agent Error:', error);
      throw new Error('Failed to generate treatment plan');
    }
  }

  log(action, details) {
    this.db.run(`INSERT INTO agent_logs (agentName, action, details) VALUES (?, ?, ?)`,
      ['TreatmentPlanAgent', action, details]);
  }
}

module.exports = TreatmentPlanAgent;