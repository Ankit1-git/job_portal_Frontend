const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5001/";

export const USER_API_ENDPOINT = `${BASE_URL}api/user`;
export const JOB_API_ENDPOINT = `${BASE_URL}api/job`;
export const APPLICATION_API_ENDPOINT = `${BASE_URL}api/application`;
export const COMPANY_API_ENDPOINT = `${BASE_URL}api/company`;   