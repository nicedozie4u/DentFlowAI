// agents/InsuranceClaimsAgent.js
class InsuranceClaimsAgent {
  constructor(db) {
    this.db = db;
  }

  async generateClaim(invoiceId) {
    try {
      if (!invoiceId) {
        throw new Error("Invoice ID is required");
      }

      // Simulate fetching invoice details
      const claim = {
        claimId: `CLM-${Date.now().toString().slice(-6)}`,
        invoiceId: parseInt(invoiceId),
        status: "Generated",
        submittedAt: new Date().toISOString(),
        totalAmount: 1250.00,
        insuranceProvider: "AXA Mansard",
        procedures: [
          { code: "D2391", tooth: "3", amount: 150 },
          { code: "D2740", tooth: "14", amount: 1100 }
        ],
        validationNotes: []
      };

      // AI Validation Rules
      if (Math.random() > 0.8) {
        claim.status = "Pending Review";
        claim.validationNotes.push("Missing X-ray attachment - recommend upload");
      } else {
        claim.status = "Ready for Submission";
      }

      this.log('InsuranceClaimsAgent', `Generated claim ${claim.claimId} for invoice #${invoiceId}`);

      // Save to database
      this.db.run(`INSERT INTO claims (invoiceId, status, submittedAt) VALUES (?, ?, ?)`,
        [invoiceId, claim.status, claim.submittedAt]);

      return claim;
    } catch (error) {
      console.error('Insurance Claims Agent Error:', error);
      throw new Error('Failed to generate insurance claim: ' + error.message);
    }
  }

  async checkPendingClaims() {
    try {
      return new Promise((resolve, reject) => {
        this.db.all(`SELECT * FROM claims WHERE status = 'pending' OR status = 'Generated'`, [], (err, rows) => {
          if (err) return reject(err);
          
          if (rows.length > 0) {
            this.log('InsuranceClaimsAgent', `Found ${rows.length} pending claims needing follow-up`);
          }
          resolve(rows);
        });
      });
    } catch (error) {
      console.error('Check Pending Claims Error:', error);
    }
  }

  log(action, details) {
    this.db.run(`INSERT INTO agent_logs (agentName, action, details) VALUES (?, ?, ?)`,
      ['InsuranceClaimsAgent', action, details]);
  }
}

module.exports = InsuranceClaimsAgent;