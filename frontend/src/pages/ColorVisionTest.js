import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, Palette, Check, X, AlertCircle, RotateCcw } from 'lucide-react';
import toast from 'react-hot-toast';

const ColorVisionTest = () => {
  const navigate = useNavigate();
  const [currentPlate, setCurrentPlate] = useState(0);
  const [responses, setResponses] = useState([]);
  const [testStarted, setTestStarted] = useState(false);
  const [testResults, setTestResults] = useState(null);
  const [showInstructions, setShowInstructions] = useState(true);

  // Ishihara-style color plates (simplified for demonstration)
  const colorPlates = [
    {
      id: 1,
      type: 'normal',
      correctAnswer: '12',
      colors: ['#FF6B6B', '#4ECDC4'],
      background: '#F8F9FA',
      description: 'Normal vision: 12, Color blind: 21'
    },
    {
      id: 2,
      type: 'normal',
      correctAnswer: '8',
      colors: ['#45B7D1', '#96CEB4'],
      background: '#F8F9FA',
      description: 'Normal vision: 8, Color blind: 3'
    },
    {
      id: 3,
      type: 'protanopia',
      correctAnswer: '6',
      colors: ['#FF6B6B', '#FFA07A'],
      background: '#F8F9FA',
      description: 'Normal vision: 6, Protanopia: 5'
    },
    {
      id: 4,
      type: 'deuteranopia',
      correctAnswer: '29',
      colors: ['#4ECDC4', '#95E1D3'],
      background: '#F8F9FA',
      description: 'Normal vision: 29, Deuteranopia: 70'
    },
    {
      id: 5,
      type: 'normal',
      correctAnswer: '5',
      colors: ['#DDA0DD', '#98D8C8'],
      background: '#F8F9FA',
      description: 'Normal vision: 5, Color blind: 2'
    },
    {
      id: 6,
      type: 'tritanopia',
      correctAnswer: '74',
      colors: ['#FFB6C1', '#87CEEB'],
      background: '#F8F9FA',
      description: 'Normal vision: 74, Tritanopia: 21'
    },
    {
      id: 7,
      type: 'normal',
      correctAnswer: '16',
      colors: ['#F4A460', '#9370DB'],
      background: '#F8F9FA',
      description: 'Normal vision: 16, Color blind: 18'
    },
    {
      id: 8,
      type: 'control',
      correctAnswer: 'No number',
      colors: ['#808080', '#A9A9A9'],
      background: '#F8F9FA',
      description: 'Control plate - no number visible'
    }
  ];

  const answerOptions = ['12', '8', '6', '29', '5', '74', '16', 'No number', 'Cannot see'];

  const startTest = () => {
    setShowInstructions(false);
    setTestStarted(true);
    setCurrentPlate(0);
    setResponses([]);
  };

  const recordAnswer = (answer) => {
    const newResponses = [
      ...responses,
      {
        plateId: colorPlates[currentPlate].id,
        selectedAnswer: answer,
        correctAnswer: colorPlates[currentPlate].correctAnswer,
        isCorrect: answer === colorPlates[currentPlate].correctAnswer
      }
    ];
    setResponses(newResponses);

    if (currentPlate < colorPlates.length - 1) {
      setCurrentPlate(currentPlate + 1);
    } else {
      calculateResults(newResponses);
    }
  };

  const calculateResults = (allResponses) => {
    const correctAnswers = allResponses.filter(r => r.isCorrect).length;
    const totalPlates = colorPlates.filter(p => p.type !== 'control').length;
    const accuracy = (correctAnswers / totalPlates) * 100;

    let diagnosis = 'Normal Color Vision';
    let type = null;
    let severity = 'normal';

    if (accuracy < 50) {
      diagnosis = 'Color Vision Deficiency Detected';
      severity = 'severe';
      
      // Simple pattern detection (in real app, would be more sophisticated)
      const protanopiaErrors = allResponses.filter(r => 
        colorPlates.find(p => p.id === r.plateId)?.type === 'protanopia' && !r.isCorrect
      ).length;
      
      const deuteranopiaErrors = allResponses.filter(r => 
        colorPlates.find(p => p.id === r.plateId)?.type === 'deuteranopia' && !r.isCorrect
      ).length;
      
      const tritanopiaErrors = allResponses.filter(r => 
        colorPlates.find(p => p.id === r.plateId)?.type === 'tritanopia' && !r.isCorrect
      ).length;

      if (protanopiaErrors > deuteranopiaErrors && protanopiaErrors > tritanopiaErrors) {
        type = 'Protanopia (Red-Green Color Blindness)';
      } else if (deuteranopiaErrors > protanopiaErrors && deuteranopiaErrors > tritanopiaErrors) {
        type = 'Deuteranopia (Red-Green Color Blindness)';
      } else if (tritanopiaErrors > 0) {
        type = 'Tritanopia (Blue-Yellow Color Blindness)';
      } else {
        type = 'General Color Vision Deficiency';
      }
    } else if (accuracy < 80) {
      diagnosis = 'Mild Color Vision Variation';
      severity = 'mild';
    }

    setTestResults({
      diagnosis,
      type,
      severity,
      accuracy: Math.round(accuracy),
      correctAnswers,
      totalPlates,
      responses: allResponses,
      recommendations: getRecommendations(severity, type)
    });
  };

  const getRecommendations = (severity, type) => {
    switch (severity) {
      case 'severe':
        return `Color vision deficiency detected (${type}). Consult an eye specialist for confirmation and counseling about career choices and daily living adaptations.`;
      case 'mild':
        return 'Mild color vision variation detected. Consider professional evaluation for confirmation, especially if color accuracy is important for your work.';
      default:
        return 'Your color vision appears normal. Regular eye check-ups are still recommended for overall eye health.';
    }
  };

  const restartTest = () => {
    setShowInstructions(true);
    setTestStarted(false);
    setCurrentPlate(0);
    setResponses([]);
    setTestResults(null);
  };

  const saveResults = async () => {
    try {
      // TODO: Save to backend
      toast.success('Color vision test results saved successfully!');
      navigate('/results');
    } catch (error) {
      toast.error('Failed to save results');
    }
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'severe': return 'danger';
      case 'mild': return 'warning';
      default: return 'success';
    }
  };

  if (showInstructions) {
    return (
      <div className="max-w-2xl mx-auto space-y-8">
        <div className="text-center space-y-4">
          <h1 className="text-3xl font-bold text-gray-900">Color Vision Test</h1>
          <p className="text-gray-600">Ishihara-style color vision screening</p>
        </div>

        <div className="card space-y-6">
          <div className="flex items-center space-x-3">
            <Palette className="h-6 w-6 text-primary-600" />
            <h2 className="text-xl font-semibold">Test Instructions</h2>
          </div>

          <div className="space-y-4">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-start space-x-2">
                <AlertCircle className="h-5 w-5 text-blue-600 mt-0.5" />
                <div className="text-sm text-blue-800">
                  <p className="font-semibold">Before you start:</p>
                  <ul className="mt-2 space-y-1">
                    <li>• Ensure good, neutral lighting (avoid colored lights)</li>
                    <li>• Remove any colored glasses or tints</li>
                    <li>• Position screen at eye level, normal reading distance</li>
                    <li>• Take your time - accuracy is more important than speed</li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-start space-x-3">
                <div className="bg-primary-100 rounded-full p-2 mt-1">
                  <span className="text-primary-600 font-bold">1</span>
                </div>
                <div>
                  <h3 className="font-semibold">Look at each plate</h3>
                  <p className="text-gray-600">Each plate contains colored dots forming a number</p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <div className="bg-primary-100 rounded-full p-2 mt-1">
                  <span className="text-primary-600 font-bold">2</span>
                </div>
                <div>
                  <h3 className="font-semibold">Identify the number</h3>
                  <p className="text-gray-600">Read the number you see in the dots</p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <div className="bg-primary-100 rounded-full p-2 mt-1">
                  <span className="text-primary-600 font-bold">3</span>
                </div>
                <div>
                  <h3 className="font-semibold">Select your answer</h3>
                  <p className="text-gray-600">Choose from the options provided</p>
                </div>
              </div>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <p className="text-sm text-yellow-800">
                <strong>Important:</strong> This is a screening test, not a diagnostic tool. 
                Results should be confirmed by an eye care professional.
              </p>
            </div>

            <button
              onClick={startTest}
              className="w-full btn-primary"
            >
              Start Color Vision Test
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (testStarted && !testResults) {
    const currentPlateData = colorPlates[currentPlate];
    
    return (
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="text-center space-y-4">
          <h1 className="text-2xl font-bold text-gray-900">Color Vision Test</h1>
          <p className="text-gray-600">Plate {currentPlate + 1} of {colorPlates.length}</p>
        </div>

        <div className="card space-y-8">
          <div className="text-center">
            <div 
              className="relative mx-auto rounded-lg shadow-lg border-2 border-gray-200"
              style={{ 
                width: '300px', 
                height: '300px',
                backgroundColor: currentPlateData.background
              }}
            >
              {/* Simplified color plate representation */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-6xl font-bold opacity-20">
                  {currentPlateData.type === 'control' ? '?' : currentPlateData.correctAnswer}
                </div>
              </div>
              {/* In a real app, this would be actual Ishihara plate patterns */}
              <div className="absolute inset-0" style={{
                background: `radial-gradient(circle at 30% 30%, ${currentPlateData.colors[0]} 20%, transparent 21%),
                            radial-gradient(circle at 70% 30%, ${currentPlateData.colors[1]} 20%, transparent 21%),
                            radial-gradient(circle at 50% 70%, ${currentPlateData.colors[0]} 25%, transparent 26%)`
              }} />
            </div>
            <p className="text-sm text-gray-500 mt-4">
              What number do you see in this plate?
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {answerOptions.map((option) => (
              <button
                key={option}
                onClick={() => recordAnswer(option)}
                className="p-3 bg-white border-2 border-gray-300 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition-colors font-medium"
              >
                {option}
              </button>
            ))}
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm text-blue-800">
              <strong>Tip:</strong> Don't guess! If you're not sure, select "Cannot see". 
              This helps provide more accurate results.
            </p>
          </div>

          <div className="flex justify-between items-center">
            <div className="text-sm text-gray-600">
              Progress: {currentPlate + 1}/{colorPlates.length}
            </div>
            <button
              onClick={restartTest}
              className="text-gray-500 hover:text-gray-700 flex items-center space-x-1"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Restart Test</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (testResults) {
    return (
      <div className="max-w-2xl mx-auto space-y-8">
        <div className="text-center space-y-4">
          <h1 className="text-3xl font-bold text-gray-900">Color Vision Test Results</h1>
          <p className="text-gray-600">Your color vision screening results</p>
        </div>

        <div className="card space-y-6">
          <div className="text-center space-y-4">
            <div className={`inline-block bg-${getSeverityColor(testResults.severity)}-100 rounded-lg p-6`}>
              <Palette className="h-12 w-12 text-primary-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-gray-800">{testResults.diagnosis}</p>
              {testResults.type && (
                <p className="text-lg text-gray-600 mt-1">{testResults.type}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 text-center">
            <div className="bg-primary-50 rounded-lg p-4">
              <p className="text-2xl font-bold text-primary-600">{testResults.accuracy}%</p>
              <p className="text-sm text-gray-600">Accuracy Score</p>
            </div>
            <div className="bg-secondary-50 rounded-lg p-4">
              <p className="text-2xl font-bold text-secondary-600">
                {testResults.correctAnswers}/{testResults.totalPlates}
              </p>
              <p className="text-sm text-gray-600">Correct Answers</p>
            </div>
          </div>

          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="font-semibold mb-2">Recommendations:</h3>
            <p className="text-gray-700">{testResults.recommendations}</p>
          </div>

          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <p className="text-sm text-yellow-800">
              <strong>Disclaimer:</strong> This is a screening test and not a substitute for professional 
              medical advice. Please consult an eye care professional for definitive diagnosis.
            </p>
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

export default ColorVisionTest;
