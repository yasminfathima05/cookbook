/*
Purpose: Express request logging wrapper using morgan; extendable for prod.
*/
import morgan from 'morgan';

export const requestLogger = morgan(':method :url :status :res[content-length] - :response-time ms');
