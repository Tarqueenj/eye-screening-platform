import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, ArrowRight, ArrowLeft, Check, X, AlertCircle, Ruler } from 'lucide-react';
import toast from 'react-hot-toast';

const VisionTest = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState('calibration');
  const [testStarted, setTestStarted] = useState(false);
  const [currentLine, setCurrentLine] = useState(0);
  const [responses, setResponses] = useState([]);
  const [deviceCalibrated, setDeviceCalibrated] = useState(false);
  const [screenSize, setScreenSize] = useState({ width: 0, height: 0 });
  const [distance, setDistance] = useState(0);
  const [testResults, setTestResults] = useState(null);

  // Snellen chart lines (simplified for demonstration)
  const snellenLines = [
    { size: 72, letters: ['E'], distance: 60, label: '20/200' },
    { size: 48, letters: ['F', 'P'], distance: 48, label: '20/100' },
    { size: 36, letters: ['T', 'O', 'Z'], distance: 36, label: '20/70' },
    { size: 24, letters: ['L', 'P', 'E', 'D'], distance: 24, label: '20/50' },
    { size: 18, letters: ['P', 'E', 'C', 'F', 'D'], distance: 18, label: '20/40' },
    { size: 14, letters: ['E', 'D', 'F', 'C', 'Z', 'P'], distance: 14, label: '20/30' },
    { size: 10, letters: ['F', 'E', 'L', 'O', 'P', 'Z', 'D'], distance: 10, label: '20/25' },
    { size: 8, letters: ['D', 'E', 'F', 'P', 'O', 'T', 'E', 'C'], distance: 8, label: '20/20' }
  ];

  useEffect(() => {
    setScreenSize({
      width: window.innerWidth,
      height: window.innerHeight
    });
  }, []);

  const startCalibration = () => {
    setCurrentStep('distance');
  };

  const completeCalibration = () => {
    if (distance >= 40 && distance <= 100) {
      setDeviceCalibrated(true);
      setCurrentStep('instructions');
      toast.success('Device calibrated successfully!');
    } else {
      toast.error('Please ensure you are 40-100cm from the screen');
    }
  };

  const startTest = () => {
    setTestStarted(true);
    setCurrentStep('testing');
    setCurrentLine(0);
    setResponses([]);
  };

  const recordResponse = (correct) => {
    const newResponses = [...responses, { line: currentLine, correct }];
    setResponses(newResponses);

    if (currentLine < snellenLines.length - 1) {
      setCurrentLine(currentLine + 1);
    } else {
      calculateResults(newResponses);
    }
  };

  const calculateResults = (allResponses) => {
    const correctLines = allResponses.filter(r => r.correct).length;
    const lastCorrectLine = allResponses
      .filter(r => r.correct)
      .pop()?.line || 0;
    
    const visionAcuity = snellenLines[lastCorrectLine]?.label || '20/200';
    const severity = getSeverity(lastCorrectLine);
    
    setTestResults({
      acuity: visionAcuity,
      severity: severity,
      recommendations: getRecommendations(severity),
      responses: allResponses
    });
    setCurrentStep('results');
  };

  const getSeverity = (lineIndex) => {
    if (lineIndex <= 2) return 'severe';
    if (lineIndex <= 4) return 'moderate';
    if (lineIndex <= 6) return 'mild';
    return 'normal';
  };

  const getRecommendations = (severity) => {
    switch (severity) {
      case 'severe':
        return 'Immediate consultation with an eye specialist recommended';
      case 'moderate':
        return 'Schedule an eye exam within 2 weeks';
      case 'mild':
        return 'Consider an eye exam in the next month';
      default:
        return 'Your vision appears normal, regular check-ups recommended';
    }
  };

  const saveResults = async () => {
    try {
      // TODO: Save to backend
      toast.success('Test results saved successfully!');
      navigate('/results');
    } catch (error) {
      toast.error('Failed to save results');
    }
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'severe': return 'danger';
      case 'moderate': return 'warning';
      case 'mild': return 'warning';
      default: return 'success';
    }
  };

  if (currentStep === 'calibration') {
    return (
      <div className="max-w-2xl mx-auto space-y-8">
        <div className="text-center space-y-4">
          <h1 className="text-3xl font-bold text-gray-900">Vision Acuity Test</h1>
          <p className="text-gray-600">Let's calibrate your device for accurate testing</p>
        </div>

        <div className="card space-y-6">
          <div className="flex items-center space-x-3">
            <Ruler className="h-6 w-6 text-primary-600" />
            <h2 className="text-xl font-semibold">Device Calibration</h2>
          </div>

          <div className="space-y-4">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-start space-x-2">
                <AlertCircle className="h-5 w-5 text-blue-600 mt-0.5" />
                <div className="text-sm text-blue-800">
                  <p className="font-semibold">Before you start:</p>
                  <ul className="mt-2 space-y-1">
                    <li>• Ensure good lighting in your room</li>
                    <li>• Remove your glasses or contact lenses</li>
                    <li>• Position yourself 40-100cm from screen</li>
                    <li>• Keep your device at eye level</li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="text-center">
              <div className="inline-block bg-gray-100 rounded-lg p-8">
                <div className="text-6xl font-bold text-gray-800">E</div>
                <p className="text-sm text-gray-600 mt-2">This should appear clearly</p>
              </div>
            </div>

            <button
              onClick={startCalibration}
              className="w-full btn-primary"
            >
              Start Calibration
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (currentStep === 'distance') {
    return (
      <div className="max-w-2xl mx-auto space-y-8">
        <div className="text-center space-y-4">
          <h1 className="text-3xl font-bold text-gray-900">Distance Measurement</h1>
          <p className="text-gray-600">Measure your distance from the screen</p>
        </div>

        <div className="card space-y-6">
          <div className="space-y-4">
            <div className="text-center">
              <div className="inline-block bg-primary-100 rounded-lg p-6">
                <Ruler className="h-12 w-12 text-primary-600 mx-auto mb-2" />
                <p className="text-2xl font-bold text-primary-800">{distance} cm</p>
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                Enter your distance from screen (40-100cm)
              </label>
              <input
                type="number"
                min="40"
                max="100"
                value={distance}
                onChange={(e) => setDistance(parseInt(e.target.value) || 0)}
                className="input-field"
                placeholder="60"
              />
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <p className="text-sm text-yellow-800">
                <strong>Tip:</strong> Use a measuring tape or ruler to measure the distance 
                from your eyes to the screen. The optimal distance is 60cm.
              </p>
            </div>

            <button
              onClick={completeCalibration}
              disabled={!distance || distance < 40 || distance > 100}
              className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Complete Calibration
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (currentStep === 'instructions') {
    return (
      <div className="max-w-2xl mx-auto space-y-8">
        <div className="text-center space-y-4">
          <h1 className="text-3xl font-bold text-gray-900">Test Instructions</h1>
          <p className="text-gray-600">How to take the vision test</p>
        </div>

        <div className="card space-y-6">
          <div className="space-y-4">
            <div className="flex items-start space-x-3">
              <div className="bg-primary-100 rounded-full p-2 mt-1">
                <span className="text-primary-600 font-bold">1</span>
              </div>
              <div>
                <h3 className="font-semibold">Cover one eye</h3>
                <p className="text-gray-600">Use your hand to cover your left eye, test your right eye first</p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <div className="bg-primary-100 rounded-full p-2 mt-1">
                <span className="text-primary-600 font-bold">2</span>
              </div>
              <div>
                <h3 className="font-semibold">Read the letters</h3>
                <p className="text-gray-600">Read each line of letters from top to bottom</p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <div className="bg-primary-100 rounded-full p-2 mt-1">
                <span className="text-primary-600 font-bold">3</span>
              </div>
              <div>
                <h3 className="font-semibold">Click your response</h3>
                <p className="text-gray-600">Click ✓ if you read correctly, ✗ if you couldn't</p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <div className="bg-primary-100 rounded-full p-2 mt-1">
                <span className="text-primary-600 font-bold">4</span>
              </div>
              <div>
                <h3 className="font-semibold">Switch eyes</h3>
                <p className="text-gray-600">After completing right eye, repeat with left eye</p>
              </div>
            </div>
          </div>

          <button
            onClick={startTest}
            className="w-full btn-primary"
          >
            Start Test
          </button>
        </div>
      </div>
    );
  }

  if (currentStep === 'testing') {
    const currentLineData = snellenLines[currentLine];
    
    return (
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="text-center space-y-4">
          <h1 className="text-2xl font-bold text-gray-900">Vision Test - Line {currentLine + 1}</h1>
          <p className="text-gray-600">Read the letters below</p>
        </div>

        <div className="card space-y-8">
          <div className="text-center">
            <div className="bg-white rounded-lg p-8 border-2 border-gray-200">
              <div 
                className="flex justify-center space-x-4"
                style={{ fontSize: `${currentLineData.size}px` }}
              >
                {currentLineData.letters.map((letter, index) => (
                  <span key={index} className="font-bold text-gray-800">
                    {letter}
                  </span>
                ))}
              </div>
            </div>
            <p className="text-sm text-gray-500 mt-2">
              Distance: {currentLineData.distance}cm | Acuity: {currentLineData.label}
            </p>
          </div>

          <div className="flex justify-center space-x-4">
            <button
              onClick={() => recordResponse(true)}
              className="flex items-center space-x-2 px-6 py-3 bg-success-600 text-white rounded-lg hover:bg-success-700 transition-colors"
            >
              <Check className="h-5 w-5" />
              <span>Read Correctly</span>
            </button>
            <button
              onClick={() => recordResponse(false)}
              className="flex items-center space-x-2 px-6 py-3 bg-danger-600 text-white rounded-lg hover:bg-danger-700 transition-colors"
            >
              <X className="h-5 w-5" />
              <span>Couldn't Read</span>
            </button>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm text-blue-800">
              <strong>Remember:</strong> Keep your distance consistent and don't squint. 
              If you're unsure, it's better to select "Couldn't Read".
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (currentStep === 'results') {
    return (
      <div className="max-w-2xl mx-auto space-y-8">
        <div className="text-center space-y-4">
          <h1 className="text-3xl font-bold text-gray-900">Test Results</h1>
          <p className="text-gray-600">Your vision screening results</p>
        </div>

        <div className="card space-y-6">
          <div className="text-center space-y-4">
            <div className={`inline-block bg-${getSeverityColor(testResults.severity)}-100 rounded-lg p-6`}>
              <Eye className="h-12 w-12 text-primary-600 mx-auto mb-2" />
              <p className="text-3xl font-bold text-gray-800">{testResults.acuity}</p>
              <p className={`text-lg font-medium text-${getSeverityColor(testResults.severity)}-600 capitalize`}>
                {testResults.severity} Vision
              </p>
            </div>
          </div>

          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="font-semibold mb-2">Recommendations:</h3>
            <p className="text-gray-700">{testResults.recommendations}</p>
          </div>

          <div className="grid grid-cols-2 gap-4 text-center">
            <div className="bg-primary-50 rounded-lg p-4">
              <p className="text-2xl font-bold text-primary-600">
                {testResults.responses.filter(r => r.correct).length}
              </p>
              <p className="text-sm text-gray-600">Lines Read Correctly</p>
            </div>
            <div className="bg-secondary-50 rounded-lg p-4">
              <p className="text-2xl font-bold text-secondary-600">
                {snellenLines.length}
              </p>
              <p className="text-sm text-gray-600">Total Lines Tested</p>
            </div>
          </div>

          <div className="flex space-x-4">
            <button
              onClick={saveResults}
              className="flex-1 btn-primary"
            >
              Save Results
            </button>
            <button
              onClick={() => navigate('/clinic-finder')}
              className="flex-1 btn-secondary"
            >
              Find Clinics
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
};

export default VisionTest;
