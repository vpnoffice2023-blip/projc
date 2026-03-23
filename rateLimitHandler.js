
/**
 * Utility to detect and handle Supabase/API rate limit errors
 */

export const isRateLimitError = (error) => {
  if (!error) return false;
  
  // Check HTTP status code (Standard 429 Too Many Requests)
  if (error.status === 429) return true;
  
  // Check Supabase/GoTrue specific error codes
  if (error.code === 'over_email_send_rate_limit') return true;
  
  // Check error message content for keywords
  const message = error.message?.toLowerCase() || '';
  return (
    message.includes('rate limit') ||
    message.includes('too many requests') ||
    message.includes('too many attempts') ||
    (message.includes('wait') && message.includes('seconds'))
  );
};

/**
 * Calculates the backoff delay based on the number of attempts
 * @param {number} attempt - Current retry attempt number
 * @param {number} baseDelay - Base delay in seconds (default 60s)
 * @param {number} maxDelay - Maximum delay in seconds (default 3600s / 1 hour)
 * @returns {number} Delay in seconds
 */
export const getBackoffDelay = (attempt = 1, baseDelay = 60, maxDelay = 3600) => {
  const delay = baseDelay * Math.pow(2, attempt - 1);
  return Math.min(delay, maxDelay);
};
