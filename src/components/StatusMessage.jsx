import { AlertCircle, LoaderCircle } from 'lucide-react';
export function Loading({label='Loading data...'}) { return <div className="status-message"><LoaderCircle className="spin" size={20}/><span>{label}</span></div>; }
export function ErrorMessage({message,onRetry}) { return <div className="error-message"><AlertCircle size={19}/><span>{message}</span>{onRetry&&<button className="text-button" onClick={onRetry}>Try again</button>}</div>; }
