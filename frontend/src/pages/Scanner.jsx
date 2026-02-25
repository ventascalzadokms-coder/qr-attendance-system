import { useEffect, useRef, useState } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import api from '../api/axios';
import { Camera, CheckCircle, XCircle } from 'lucide-react';

export default function Scanner() {
    const [scanResult, setScanResult] = useState(null);
    const [error, setError] = useState(null);
    const scannerRef = useRef(null);

    useEffect(() => {
        // Initialize scanner
        const scanner = new Html5QrcodeScanner(
            "reader",
            { fps: 10, qrbox: { width: 250, height: 250 } },
      /* verbose= */ false
        );

        scanner.render(onScanSuccess, onScanFailure);
        scannerRef.current = scanner;

        return () => {
            if (scannerRef.current) {
                scannerRef.current.clear().catch(error => console.error("Failed to clear scanner", error));
            }
        };
    }, []);

    const onScanSuccess = async (decodedText) => {
        if (scanResult) return; // Prevent multiple scans while processing

        try {
            // Pause scanning
            if (scannerRef.current) scannerRef.current.pause();

            const response = await api.post('/attendance/scan', { qrCode: decodedText });
            setScanResult({ success: true, message: response.data.message });
            setTimeout(() => {
                setScanResult(null);
                if (scannerRef.current) scannerRef.current.resume();
            }, 3000);
        } catch (err) {
            console.error(err);
            setScanResult({ success: false, message: err.response?.data?.message || 'Scan failed' });
            setTimeout(() => {
                setScanResult(null);
                if (scannerRef.current) scannerRef.current.resume();
            }, 3000);
        }
    };

    const onScanFailure = (error) => {
        // handle scan failure, usually better to ignore and keep scanning.
        // console.warn(`Code scan error = ${error}`);
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-[calc(100vh-100px)]">
            <h2 className="text-2xl font-bold mb-6 text-gray-800 flex items-center gap-2">
                <Camera /> Scan QR Code
            </h2>

            <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200 w-full max-w-md">
                <div id="reader" className="w-full"></div>
                {scanResult && (
                    <div className={`mt-4 p-4 rounded-lg flex items-center gap-3 ${scanResult.success ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                        }`}>
                        {scanResult.success ? <CheckCircle /> : <XCircle />}
                        <p className="font-medium">{scanResult.message}</p>
                    </div>
                )}
            </div>
            <p className="mt-4 text-gray-500 text-sm">
                Point the camera at an employee QR code to register attendance.
            </p>
        </div>
    );
}
