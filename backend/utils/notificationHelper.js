const Request = require('../models/Request');

function extractDocName(message) {
    if (!message) return null;

    const patterns = [
        /Nouvelle demande soumise\s*:\s*(.+?)\s+par\s/i,
        /Nouvelle demande de\s+(.+?)\.\s*$/i,
        /Nouvelle demande\s*:\s*(.+?)\s*[—-]\s*soumise/i,
        /^(.+?)\s*[—-]\s*soumise par/i,
    ];

    for (const pattern of patterns) {
        const match = message.match(pattern);
        if (match) return match[1].trim();
    }

    return null;
}

async function resolveRequestStudent(notification) {
    let request = notification.request_id;

    if (request && (request._id || typeof request === 'string')) {
        const requestId = request._id || request;
        request = await Request.findById(requestId).populate('student_id', 'name email');
    }

    if (!request?.student_id && notification.title === 'Nouvelle demande soumise') {
        const time = new Date(notification.created_at);
        request = await Request.findOne({
            created_at: {
                $gte: new Date(time.getTime() - 5000),
                $lte: new Date(time.getTime() + 5000),
            },
        }).populate('student_id', 'name email');
    }

    return request?.student_id || null;
}

async function enrichNotification(notification) {
    if (!notification) return null;

    const n = notification.toObject ? notification.toObject() : { ...notification };

    let senderName = null;
    let senderId = null;

    // For new-request alerts, the submitting student on the request is the source of truth
    if (n.title === 'Nouvelle demande soumise') {
        const student = await resolveRequestStudent(n);
        if (student) {
            senderName = student.name;
            senderId = student._id;
            const docName = extractDocName(n.message) || 'document';
            n.message = `${docName} — soumise par ${senderName}.`;
        }
    }

    if (!senderName) {
        senderName = n.sender_id?.name;
        senderId = n.sender_id?._id || n.sender_id;
    }

    if (!senderName && n.request_id?.student_id?.name) {
        senderName = n.request_id.student_id.name;
        senderId = n.request_id.student_id._id;
    }

    n.sender_name = senderName || null;
    if (senderId) {
        n.sender_id = senderId;
    }

    return n;
}

async function enrichNotifications(notifications) {
    const enriched = await Promise.all(notifications.map(enrichNotification));
    return enriched.filter(Boolean);
}

module.exports = { enrichNotification, enrichNotifications };
