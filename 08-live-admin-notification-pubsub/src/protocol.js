export const channel = 'notifications';
export const priorities = ['low', 'normal', 'high'];

export function notificationData(body) {
  if (!body || typeof body !== 'object') return null;
  const fields = ['userId', 'type', 'message'];
  const limits = [80, 40, 500];
  const values = fields.map(field => typeof body[field] === 'string' ? body[field].trim() : '');
  const priority = body.priority ?? 'normal';
  if (!priorities.includes(priority) || values.some((value, index) => !value || value.length > limits[index])) return null;
  return { userId: values[0], type: values[1], message: values[2], priority };
}
