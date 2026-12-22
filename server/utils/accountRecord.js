async function findByAccountEmail(Model, email) {
    const escapedEmail = email.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const records = await Model.find({
        email: { $regex: `^${escapedEmail}$`, $options: 'i' }
    }).limit(2);

    return {
        record: records.length === 1 ? records[0] : null,
        ambiguous: records.length > 1
    };
}

module.exports = findByAccountEmail;
