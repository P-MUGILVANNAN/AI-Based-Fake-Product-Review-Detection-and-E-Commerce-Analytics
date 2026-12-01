const { AuditLog } = require('../models');
const logger = require('../utils/logger');

/**
 * Log an auditable event in MongoDB
 */
const logAuditEvent = async ({
  actor = null,
  actorEmail = 'system',
  actorRole = 'system',
  action,
  entityType,
  entityId = null,
  metadata = {},
  req = null
}) => {
  try {
    const ipAddress = req ? req.ip || req.headers['x-forwarded-for'] || '' : '';
    const userAgent = req ? req.headers['user-agent'] || '' : '';

    await AuditLog.create({
      actor: actor || (req && req.user ? req.user._id : null),
      actorEmail: actorEmail || (req && req.user ? req.user.email : 'system'),
      actorRole: actorRole || (req && req.user ? req.user.role : 'system'),
      action,
      entityType,
      entityId,
      metadata,
      ipAddress,
      userAgent,
      timestamp: new Date()
    });
  } catch (error) {
    // Non-blocking: audit failure should not crash primary business transaction
    logger.error(`Failed to record audit log: ${error.message}`, { action, entityType });
  }
};

module.exports = {
  logAuditEvent
};
