// Validation utilities for device calibration and reliability scoring

export class DeviceValidator {
  constructor() {
    this.deviceInfo = this.getDeviceInfo();
    this.calibrationData = null;
  }

  getDeviceInfo() {
    return {
      userAgent: navigator.userAgent,
      platform: navigator.platform,
      vendor: navigator.vendor,
      screen: {
        width: screen.width,
        height: screen.height,
        colorDepth: screen.colorDepth,
        pixelDepth: screen.pixelDepth
      },
      viewport: {
        width: window.innerWidth,
        height: window.innerHeight,
        devicePixelRatio: window.devicePixelRatio || 1
      },
      hardware: {
        cores: navigator.hardwareConcurrency || 'unknown',
        memory: navigator.deviceMemory || 'unknown'
      },
      connection: this.getConnectionInfo()
    };
  }

  getConnectionInfo() {
    if (navigator.connection) {
      return {
        effectiveType: navigator.connection.effectiveType,
        downlink: navigator.connection.downlink,
        rtt: navigator.connection.rtt
      };
    }
    return null;
  }

  async calibrateDevice() {
    const calibration = {
      timestamp: new Date().toISOString(),
      deviceInfo: this.deviceInfo,
      screenCalibration: await this.calibrateScreen(),
      lightingCheck: await this.checkLightingConditions(),
      distanceValidation: await this.validateDistance(),
      touchCalibration: this.calibrateTouchScreen()
    };

    this.calibrationData = calibration;
    return calibration;
  }

  async calibrateScreen() {
    const screenTest = document.createElement('div');
    screenTest.style.cssText = `
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      width: 100px;
      height: 100px;
      background: linear-gradient(45deg, #ff0000, #00ff00, #0000ff);
      border: 2px solid #000;
      z-index: 10000;
    `;
    
    document.body.appendChild(screenTest);
    
    return new Promise((resolve) => {
      setTimeout(() => {
        const rect = screenTest.getBoundingClientRect();
        document.body.removeChild(screenTest);
        
        resolve({
          actualSize: {
            width: rect.width,
            height: rect.height
          },
          expectedSize: {
            width: 100,
            height: 100
          },
          scaleRatio: {
            x: rect.width / 100,
            y: rect.height / 100
          },
          isAccurate: Math.abs(rect.width - 100) < 5 && Math.abs(rect.height - 100) < 5
        });
      }, 1000);
    });
  }

  async checkLightingConditions() {
    return new Promise((resolve) => {
      if ('AmbientLightSensor' in window) {
        const sensor = new AmbientLightSensor();
        sensor.addEventListener('reading', () => {
          resolve({
            lux: sensor.illuminance,
            quality: this.getLightingQuality(sensor.illuminance),
            isOptimal: sensor.illuminance >= 300 && sensor.illuminance <= 1000
          });
        });
        sensor.start();
      } else {
        // Fallback: ask user about lighting conditions
        resolve({
          lux: null,
          quality: 'unknown',
          isOptimal: null,
          userReported: null
        });
      }
    });
  }

  getLightingQuality(lux) {
    if (lux < 50) return 'very_low';
    if (lux < 200) return 'low';
    if (lux < 500) return 'good';
    if (lux < 1000) return 'optimal';
    return 'very_bright';
  }

  async validateDistance() {
    // Use device orientation and screen size to estimate distance
    return new Promise((resolve) => {
      if (window.DeviceOrientationEvent) {
        window.addEventListener('deviceorientation', (event) => {
          const tilt = Math.abs(event.beta);
          const estimatedDistance = this.estimateDistanceFromTilt(tilt);
          
          resolve({
            tilt: tilt,
            estimatedDistance: estimatedDistance,
            isOptimal: estimatedDistance >= 40 && estimatedDistance <= 100,
            quality: this.getDistanceQuality(estimatedDistance)
          });
        }, { once: true });
      } else {
        resolve({
          tilt: null,
          estimatedDistance: null,
          isOptimal: null,
          quality: 'unknown'
        });
      }
    });
  }

  estimateDistanceFromTilt(tilt) {
    // Simplified distance estimation based on screen tilt
    // In reality, this would require more complex calculations
    if (tilt < 10) return 60; // Optimal viewing angle
    if (tilt < 20) return 50;
    if (tilt < 30) return 45;
    return 40; // Closer distance for steeper angles
  }

  getDistanceQuality(distance) {
    if (distance < 30) return 'too_close';
    if (distance < 40) return 'close';
    if (distance <= 100) return 'optimal';
    if (distance <= 150) return 'far';
    return 'too_far';
  }

  calibrateTouchScreen() {
    if ('ontouchstart' in window) {
      return {
        hasTouch: true,
        maxTouchPoints: navigator.maxTouchPoints || 1,
        touchAccuracy: 'unknown' // Would need actual touch testing
      };
    }
    return {
      hasTouch: false,
      maxTouchPoints: 0,
      touchAccuracy: 'not_applicable'
    };
  }

  calculateReliabilityScore(testData) {
    if (!this.calibrationData) {
      console.warn('Device not calibrated');
      return 0.5;
    }

    const scores = {
      screenCalibration: this.getScreenCalibrationScore(),
      lightingConditions: this.getLightingScore(),
      distanceValidation: this.getDistanceScore(),
      deviceConsistency: this.getDeviceConsistencyScore(testData),
      responsePattern: this.getResponsePatternScore(testData)
    };

    const weights = {
      screenCalibration: 0.2,
      lightingConditions: 0.25,
      distanceValidation: 0.25,
      deviceConsistency: 0.15,
      responsePattern: 0.15
    };

    const totalScore = Object.keys(scores).reduce((total, key) => {
      return total + (scores[key] * weights[key]);
    }, 0);

    return Math.min(1, Math.max(0, totalScore));
  }

  getScreenCalibrationScore() {
    const calibration = this.calibrationData.screenCalibration;
    if (!calibration.isAccurate) {
      const error = Math.abs(calibration.scaleRatio.x - 1) + Math.abs(calibration.scaleRatio.y - 1);
      return Math.max(0, 1 - error / 0.2); // 20% error tolerance
    }
    return 1.0;
  }

  getLightingScore() {
    const lighting = this.calibrationData.lightingCheck;
    if (lighting.isOptimal === true) return 1.0;
    if (lighting.isOptimal === false) return 0.5;
    return 0.7; // Unknown lighting conditions
  }

  getDistanceScore() {
    const distance = this.calibrationData.distanceValidation;
    if (distance.isOptimal === true) return 1.0;
    if (distance.isOptimal === false) return 0.6;
    return 0.8; // Unknown distance
  }

  getDeviceConsistencyScore(testData) {
    // Check for consistent response times and patterns
    if (!testData.responses || testData.responses.length < 3) return 0.5;

    const responseTimes = testData.responses
      .filter(r => r.response_time)
      .map(r => r.response_time);

    if (responseTimes.length < 2) return 0.7;

    const avgTime = responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length;
    const variance = responseTimes.reduce((sum, time) => {
      return sum + Math.pow(time - avgTime, 2);
    }, 0) / responseTimes.length;

    // Lower variance = more consistent = higher score
    const consistencyScore = Math.max(0, 1 - variance / (avgTime * avgTime));
    return consistencyScore;
  }

  getResponsePatternScore(testData) {
    if (!testData.responses) return 0.5;

    // Check for realistic response patterns
    const correctAnswers = testData.responses.filter(r => r.correct).length;
    const totalAnswers = testData.responses.length;
    const accuracy = correctAnswers / totalAnswers;

    // Very high accuracy might indicate guessing or cheating
    // Very low accuracy might indicate lack of attention
    if (accuracy > 0.95) return 0.7;
    if (accuracy < 0.1) return 0.6;
    
    // Normal accuracy range gets higher score
    return 0.9;
  }

  getValidationFlags(testData) {
    const flags = [];
    const score = this.calculateReliabilityScore(testData);

    if (score < 0.5) {
      flags.push('low_reliability');
    }

    if (this.calibrationData?.screenCalibration?.isAccurate === false) {
      flags.push('screen_calibration_issue');
    }

    if (this.calibrationData?.lightingCheck?.isOptimal === false) {
      flags.push('suboptimal_lighting');
    }

    if (this.calibrationData?.distanceValidation?.isOptimal === false) {
      flags.push('distance_issue');
    }

    // Check for rapid responses (possible guessing)
    const avgResponseTime = this.getAverageResponseTime(testData);
    if (avgResponseTime < 1.0) {
      flags.push('rapid_responses');
    }

    // Check for inconsistent patterns
    if (this.hasInconsistentPattern(testData)) {
      flags.push('inconsistent_pattern');
    }

    return flags;
  }

  getAverageResponseTime(testData) {
    if (!testData.responses) return 0;

    const responseTimes = testData.responses
      .filter(r => r.response_time)
      .map(r => r.response_time);

    if (responseTimes.length === 0) return 0;

    return responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length;
  }

  hasInconsistentPattern(testData) {
    if (!testData.responses || testData.responses.length < 5) return false;

    // Check for alternating correct/incorrect patterns
    let alternations = 0;
    for (let i = 1; i < testData.responses.length; i++) {
      if (testData.responses[i].correct !== testData.responses[i-1].correct) {
        alternations++;
      }
    }

    // Too many alternations might indicate inconsistent attention
    return alternations > testData.responses.length * 0.6;
  }

  generateValidationReport(testData) {
    const score = this.calculateReliabilityScore(testData);
    const flags = this.getValidationFlags(testData);

    return {
      reliabilityScore: score,
      confidence: this.getConfidenceLevel(score),
      flags: flags,
      recommendations: this.getRecommendations(flags, score),
      calibrationData: this.calibrationData,
      deviceInfo: this.deviceInfo
    };
  }

  getConfidenceLevel(score) {
    if (score >= 0.8) return 'high';
    if (score >= 0.6) return 'medium';
    if (score >= 0.4) return 'low';
    return 'very_low';
  }

  getRecommendations(flags, score) {
    const recommendations = [];

    if (score < 0.5) {
      recommendations.push('Consider retaking the test in better conditions');
    }

    if (flags.includes('screen_calibration_issue')) {
      recommendations.push('Ensure your device display settings are at default');
    }

    if (flags.includes('suboptimal_lighting')) {
      recommendations.push('Move to an area with better lighting');
    }

    if (flags.includes('distance_issue')) {
      recommendations.push('Adjust your distance from the screen (40-100cm recommended)');
    }

    if (flags.includes('rapid_responses')) {
      recommendations.push('Take more time to read each test item carefully');
    }

    if (flags.includes('inconsistent_pattern')) {
      recommendations.push('Take breaks if needed and maintain focus during the test');
    }

    if (recommendations.length === 0) {
      recommendations.push('Test conditions appear optimal for accurate results');
    }

    return recommendations;
  }
}

// Singleton instance for the application
export const deviceValidator = new DeviceValidator();
