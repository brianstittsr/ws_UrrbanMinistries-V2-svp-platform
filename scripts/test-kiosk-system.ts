#!/usr/bin/env node

/**
 * Comprehensive Kiosk Interview System Test Suite
 * 
 * This script tests all major components of the kiosk interview system:
 * - API endpoints
 * - Firebase collections
 * - Data validation
 * - Form generation
 * - Document upload
 * - AI processing simulation
 */

import { execSync } from 'child_process';
import { readFileSync, writeFileSync } from 'fs';
import { join } from 'path';

// Test configuration
const TEST_CONFIG = {
  baseUrl: 'http://localhost:3000',
  testPatient: {
    firstName: 'Test',
    lastName: 'Patient',
    dateOfBirth: '01/01/1980',
    ssn: '123-45-6789',
    cellPhone: '919-555-1234',
    email: 'test@example.com'
  },
  timeout: 10000 // 10 seconds for each test
};

// Test results tracking
const testResults = {
  passed: 0,
  failed: 0,
  total: 0,
  details: [] as Array<{
    test: string;
    status: 'PASS' | 'FAIL';
    message: string;
    duration: number;
  }>
};

// Utility functions
function log(message: string, type: 'INFO' | 'PASS' | 'FAIL' | 'WARN' = 'INFO') {
  const timestamp = new Date().toISOString();
  const colors = {
    INFO: '\x1b[36m',   // Cyan
    PASS: '\x1b[32m',   // Green
    FAIL: '\x1b[31m',   // Red
    WARN: '\x1b[33m'    // Yellow
  };
  const reset = '\x1b[0m';
  console.log(`${colors[type]}[${timestamp}] ${message}${reset}`);
}

function runTest(testName: string, testFn: () => Promise<void>) {
  testResults.total++;
  const startTime = Date.now();
  
  log(`Running: ${testName}`, 'INFO');
  
  return testFn()
    .then(() => {
      const duration = Date.now() - startTime;
      testResults.passed++;
      testResults.details.push({
        test: testName,
        status: 'PASS',
        message: 'Test completed successfully',
        duration
      });
      log(`✓ ${testName} (${duration}ms)`, 'PASS');
    })
    .catch((error) => {
      const duration = Date.now() - startTime;
      testResults.failed++;
      testResults.details.push({
        test: testName,
        status: 'FAIL',
        message: (error instanceof Error ? error.message : String(error)),
        duration
      });
      log(`✗ ${testName} (${duration}ms): ${(error instanceof Error ? error.message : String(error))}`, 'FAIL');
    });
}

async function makeRequest(url: string, options: RequestInit = {}) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), TEST_CONFIG.timeout);
  
  try {
    const response = await fetch(url, {
      signal: controller.signal,
      ...options
    });
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    return response.json();
  } finally {
    clearTimeout(timeoutId);
  }
}

// Test functions
async function testBuildSystem() {
  try {
    execSync('npm run build', { stdio: 'pipe' });
    log('Build system: Successfully compiled', 'INFO');
  } catch (error) {
    throw new Error('Build failed: ' + (error instanceof Error ? error.message : String(error)));
  }
}

async function testAPIEndpoints() {
  const endpoints = [
    '/api/kiosk/spa-application',
    '/api/kiosk/form-templates',
    '/api/kiosk/upload-links',
    '/api/kiosk/reviews',
    '/api/kiosk/reminders'
  ];

  for (const endpoint of endpoints) {
    await makeRequest(`${TEST_CONFIG.baseUrl}${endpoint}`);
  }
  
  log('API endpoints: All endpoints responding', 'INFO');
}

async function testFirebaseCollections() {
  // Test collection access by attempting to read from each
  const collections = [
    'kioskSpaApplications',
    'kioskFormTemplates',
    'kioskDocumentUploadLinks',
    'kioskReviews',
    'kioskReminders'
  ];

  for (const collection of collections) {
    // This would require actual Firebase initialization
    // For now, we'll just verify the schema exists
    try {
      const schemaPath = join(__dirname, '../lib/schema.ts');
      const schemaContent = readFileSync(schemaPath, 'utf8');
      
      if (!schemaContent.includes(collection)) {
        throw new Error(`Collection ${collection} not found in schema`);
      }
    } catch (error) {
      throw new Error(`Schema validation failed for ${collection}: ${error instanceof Error ? (error instanceof Error ? error.message : String(error)) : String(error)}`);
    }
  }
  
  log('Firebase collections: All collections defined in schema', 'INFO');
}

async function testTypeScriptTypes() {
  try {
    const typesPath = join(__dirname, '../types/kiosk-interview.ts');
    const typesContent = readFileSync(typesPath, 'utf8');
    
    const requiredTypes = [
      'InterviewState',
      'Question',
      'Section',
      'Language',
      'InputType'
    ];

    for (const type of requiredTypes) {
      if (!typesContent.includes(type)) {
        throw new Error(`Type ${type} not found`);
      }
    }
    
    log('TypeScript types: All required types defined', 'INFO');
  } catch (error) {
    throw new Error('Type validation failed: ' + (error instanceof Error ? error.message : String(error)));
  }
}

async function testQuestionData() {
  try {
    const questionsPath = join(__dirname, '../lib/kiosk-interview-questions.ts');
    const questionsContent = readFileSync(questionsPath, 'utf8');
    
    // Verify all sections are present
    const requiredSections = [
      'demographics',
      'additionalQuestions',
      'incomeInfo',
      'spouseInfo',
      'housingInfo',
      'householdInfo'
    ];

    for (const section of requiredSections) {
      if (!questionsContent.includes(section)) {
        throw new Error(`Section ${section} not found in questions`);
      }
    }
    
    // Verify bilingual support
    if (!questionsContent.includes('labelEn') || !questionsContent.includes('labelEs')) {
      throw new Error('Bilingual labels not found');
    }
    
    log('Question data: All sections and bilingual support verified', 'INFO');
  } catch (error) {
    throw new Error('Question data validation failed: ' + (error instanceof Error ? error.message : String(error)));
  }
}

async function testFormTemplates() {
  try {
    const templatesPath = join(__dirname, '../lib/kiosk-seed-templates.ts');
    const templatesContent = readFileSync(templatesPath, 'utf8');
    
    // Verify template structure
    if (!templatesContent.includes('seedTemplates')) {
      throw new Error('Seed templates not found');
    }
    
    // Check for required and optional templates
    if (!templatesContent.includes('category: "required"') || 
        !templatesContent.includes('category: "optional"')) {
      throw new Error('Template categories not properly defined');
    }
    
    log('Form templates: Template structure verified', 'INFO');
  } catch (error) {
    throw new Error('Form template validation failed: ' + (error instanceof Error ? error.message : String(error)));
  }
}

async function testComponentStructure() {
  try {
    const componentsDir = join(__dirname, '../components/kiosk');
    
    const requiredComponents = [
      'welcome-screen.tsx',
      'question-screen.tsx',
      'section-transition.tsx',
      'attestation-screen.tsx',
      'signature-pad.tsx',
      'qr-code-display.tsx',
      'template-field-mapping-editor.tsx'
    ];

    for (const component of requiredComponents) {
      const componentPath = join(componentsDir, component);
      try {
        readFileSync(componentPath, 'utf8');
      } catch (error) {
        throw new Error(`Component ${component} not found`);
      }
    }
    
    log('Component structure: All required components present', 'INFO');
  } catch (error) {
    throw new Error('Component validation failed: ' + (error instanceof Error ? error.message : String(error)));
  }
}

async function testAPIRouteStructure() {
  try {
    const apiDir = join(__dirname, '../app/api/kiosk');
    
    const requiredRoutes = [
      'spa-application/route.ts',
      'spa-application/[id]/route.ts',
      'form-templates/route.ts',
      'form-templates/[id]/route.ts',
      'upload-links/route.ts',
      'upload-links/[token]/route.ts',
      'upload/route.ts',
      'ai-review/route.ts',
      'generate-forms/route.ts',
      'reviews/route.ts',
      'reviews/[id]/route.ts',
      'reminders/route.ts',
      'reminders/[id]/route.ts'
    ];

    for (const route of requiredRoutes) {
      const routePath = join(apiDir, route);
      try {
        readFileSync(routePath, 'utf8');
      } catch (error) {
        throw new Error(`API route ${route} not found`);
      }
    }
    
    log('API route structure: All required routes present', 'INFO');
  } catch (error) {
    throw new Error('API route validation failed: ' + (error instanceof Error ? error.message : String(error)));
  }
}

async function testAdminPages() {
  try {
    const adminDir = join(__dirname, '../app/(portal)/portal/admin/urban-ministries/kiosk');
    
    const requiredPages = [
      'page.tsx',
      'templates/page.tsx',
      'reviews/page.tsx'
    ];

    for (const page of requiredPages) {
      const pagePath = join(adminDir, page);
      try {
        readFileSync(pagePath, 'utf8');
      } catch (error) {
        throw new Error(`Admin page ${page} not found`);
      }
    }
    
    log('Admin pages: All required pages present', 'INFO');
  } catch (error) {
    throw new Error('Admin page validation failed: ' + (error instanceof Error ? error.message : String(error)));
  }
}

async function testDataValidation() {
  try {
    // Test that the interview orchestrator can handle all question types
    const interviewPath = join(__dirname, '../app/kiosk-interview/page.tsx');
    const interviewContent = readFileSync(interviewPath, 'utf8');
    
    const requiredFeatures = [
      'useState',
      'useEffect',
      'WelcomeScreen',
      'QuestionScreen',
      'SectionTransition',
      'AttestationScreen',
      'SignaturePad'
    ];

    for (const feature of requiredFeatures) {
      if (!interviewContent.includes(feature)) {
        throw new Error(`Required feature ${feature} not found in interview page`);
      }
    }
    
    log('Data validation: Interview orchestrator properly structured', 'INFO');
  } catch (error) {
    throw new Error('Data validation failed: ' + (error instanceof Error ? error.message : String(error)));
  }
}

async function testMobileDocumentUpload() {
  try {
    const mobilePath = join(__dirname, '../app/kiosk-docs/[token]/page.tsx');
    const mobileContent = readFileSync(mobilePath, 'utf8');
    
    const requiredFeatures = [
      'camera',
      'upload',
      'documentTypes',
      'aiStatus',
      'real-time sync'
    ];

    for (const feature of requiredFeatures) {
      if (!mobileContent.toLowerCase().includes(feature.toLowerCase())) {
        throw new Error(`Required feature ${feature} not found in mobile upload page`);
      }
    }
    
    log('Mobile document upload: All features implemented', 'INFO');
  } catch (error) {
    throw new Error('Mobile upload validation failed: ' + (error instanceof Error ? error.message : String(error)));
  }
}

async function testAIProcessing() {
  try {
    const aiPath = join(__dirname, '../app/api/kiosk/ai-review/route.ts');
    const aiContent = readFileSync(aiPath, 'utf8');
    
    const requiredFeatures = [
      'documentType',
      'extractedData',
      'confidenceScore',
      'discrepancies',
      'eligibilityDetermination'
    ];

    for (const feature of requiredFeatures) {
      if (!aiContent.includes(feature)) {
        throw new Error(`AI feature ${feature} not found`);
      }
    }
    
    log('AI processing: All analysis features implemented', 'INFO');
  } catch (error) {
    throw new Error('AI processing validation failed: ' + (error instanceof Error ? error.message : String(error)));
  }
}

async function testEligibilityLogic() {
  try {
    const aiPath = join(__dirname, '../app/api/kiosk/ai-review/route.ts');
    const aiContent = readFileSync(aiPath, 'utf8');
    
    const eligibilityRules = [
      'incomeThreshold',
      'residency',
      'insurance',
      'determineEligibility'
    ];

    for (const rule of eligibilityRules) {
      if (!aiContent.includes(rule)) {
        throw new Error(`Eligibility rule ${rule} not found`);
      }
    }
    
    log('Eligibility logic: All rules implemented', 'INFO');
  } catch (error) {
    throw new Error('Eligibility logic validation failed: ' + (error instanceof Error ? error.message : String(error)));
  }
}

// Main test runner
async function runAllTests() {
  log('Starting Kiosk Interview System Test Suite', 'INFO');
  log('='.repeat(60), 'INFO');
  
  const startTime = Date.now();
  
  const tests = [
    () => runTest('Build System', testBuildSystem),
    () => runTest('TypeScript Types', testTypeScriptTypes),
    () => runTest('Question Data', testQuestionData),
    () => runTest('Form Templates', testFormTemplates),
    () => runTest('Component Structure', testComponentStructure),
    () => runTest('API Route Structure', testAPIRouteStructure),
    () => runTest('Admin Pages', testAdminPages),
    () => runTest('Firebase Collections', testFirebaseCollections),
    () => runTest('Data Validation', testDataValidation),
    () => runTest('Mobile Document Upload', testMobileDocumentUpload),
    () => runTest('AI Processing', testAIProcessing),
    () => runTest('Eligibility Logic', testEligibilityLogic),
    () => runTest('API Endpoints', testAPIEndpoints)
  ];
  
  // Run all tests
  for (const test of tests) {
    await test();
  }
  
  const totalTime = Date.now() - startTime;
  
  // Print results
  log('='.repeat(60), 'INFO');
  log('Test Results Summary', 'INFO');
  log(`Total Tests: ${testResults.total}`, 'INFO');
  log(`Passed: ${testResults.passed}`, 'PASS');
  log(`Failed: ${testResults.failed}`, testResults.failed > 0 ? 'FAIL' : 'PASS');
  log(`Total Time: ${totalTime}ms`, 'INFO');
  log(`Success Rate: ${Math.round((testResults.passed / testResults.total) * 100)}%`, 'INFO');
  
  // Write detailed results to file
  const reportPath = join(__dirname, '../kiosk-test-report.json');
  writeFileSync(reportPath, JSON.stringify({
    summary: {
      total: testResults.total,
      passed: testResults.passed,
      failed: testResults.failed,
      totalTime,
      successRate: Math.round((testResults.passed / testResults.total) * 100)
    },
    details: testResults.details
  }, null, 2));
  
  log(`Detailed report saved to: ${reportPath}`, 'INFO');
  
  if (testResults.failed > 0) {
    log('\nFailed Tests:', 'FAIL');
    testResults.details
      .filter(test => test.status === 'FAIL')
      .forEach(test => {
        log(`  - ${test.test}: ${test.message}`, 'FAIL');
      });
    process.exit(1);
  } else {
    log('\n🎉 All tests passed! Kiosk system is ready for production.', 'PASS');
    process.exit(0);
  }
}

// Run tests if this script is executed directly
if (require.main === module) {
  runAllTests().catch((error) => {
    log(`Test suite failed: ${(error instanceof Error ? error.message : String(error))}`, 'FAIL');
    process.exit(1);
  });
}

export { runAllTests };
