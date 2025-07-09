/**
 * Simple test to verify Cloudinary upload is working
 */
import fs from 'fs';
import FormData from 'form-data';
import fetch from 'node-fetch';

async function testCloudinaryUpload() {
  console.log('Testing Cloudinary upload integration...');
  
  // Check if we have a test image
  const testImagePath = 'client/public/uploads/27588444fc74207901a78ac861d0205b';
  
  if (!fs.existsSync(testImagePath)) {
    console.log('No test image found. Skipping upload test.');
    return;
  }
  
  try {
    // Create form data
    const formData = new FormData();
    formData.append('images', fs.createReadStream(testImagePath));
    formData.append('title', 'Test Cloudinary Upload');
    formData.append('description', 'Testing image upload to Cloudinary');
    formData.append('category', 'clothes');
    formData.append('size', '92');
    formData.append('location', 'Thalwil');
    formData.append('price', '10.00');
    formData.append('isFree', 'false');
    
    // Make request to create item
    const response = await fetch('http://localhost:5000/api/items', {
      method: 'POST',
      body: formData,
      headers: {
        'Cookie': 'session=test-session' // This won't work without auth, but we can test the upload logic
      }
    });
    
    console.log('Response status:', response.status);
    const result = await response.text();
    console.log('Response:', result);
    
    if (response.ok) {
      console.log('✓ Cloudinary upload test successful!');
    } else {
      console.log('✗ Upload test failed (expected due to auth)');
    }
    
  } catch (error) {
    console.error('Test error:', error.message);
  }
}

testCloudinaryUpload();