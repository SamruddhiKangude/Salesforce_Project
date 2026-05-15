const express = require('express');
const jsforce = require('jsforce');
const cookieParser = require('cookie-parser');
require('dotenv').config();

const app = express();
app.use(express.json());
app.use(cookieParser());

// Auth URL
app.get('/api/auth/login', (req, res) => {
  const { env } = req.query;
  const loginUrl = env || process.env.SF_LOGIN_URL || 'https://login.salesforce.com';
  
  const oauth2 = new jsforce.OAuth2({
    clientId: process.env.SF_CLIENT_ID,
    clientSecret: process.env.SF_CLIENT_SECRET,
    redirectUri: process.env.SF_REDIRECT_URI,
    loginUrl: loginUrl
  });
  
  res.redirect(oauth2.getAuthorizationUrl({ scope: 'api id web refresh_token' }));
});

// Callback
app.get('/api/auth/callback', (req, res) => {
  const { code } = req.query;
  
  // Note: For dynamic envs, we should ideally keep the oauth2 instance in session 
  // or recreate it with the same params. For simplicity in this demo:
  const oauth2 = new jsforce.OAuth2({
    clientId: process.env.SF_CLIENT_ID,
    clientSecret: process.env.SF_CLIENT_SECRET,
    redirectUri: process.env.SF_REDIRECT_URI,
    loginUrl: 'https://login.salesforce.com' // jsforce handles the actual instance URL internally after authorization
  });

  const conn = new jsforce.Connection({ oauth2 });
  conn.authorize(code, (err, userInfo) => {
    if (err) {
      return res.status(500).send(err.message);
    }
    // Store tokens in cookies (secure in production)
    res.cookie('accessToken', conn.accessToken, { httpOnly: true });
    res.cookie('instanceUrl', conn.instanceUrl, { httpOnly: true });
    res.cookie('userId', userInfo.id, { httpOnly: true });
    res.cookie('orgId', userInfo.organizationId, { httpOnly: true });
    
    res.redirect('/');
  });
});

// Get User Info
app.get('/api/user', async (req, res) => {
  const { accessToken, instanceUrl } = req.cookies;
  if (!accessToken || !instanceUrl) return res.status(401).json({ error: 'Unauthorized' });

  const conn = new jsforce.Connection({ accessToken, instanceUrl });
  try {
    const identity = await conn.identity();
    console.log('[v2] Identity ID:', identity.organization_id);
    
    const orgResult = await conn.query(`SELECT Name FROM Organization WHERE Id = '${identity.organization_id}' OR Id = '${identity.organization_id.substring(0, 15)}'`);
    const orgName = orgResult.records[0]?.Name || 'Salesforce Organization';
    console.log('[v2] Org Name Result:', orgName);
    
    res.json({
      username: identity.username,
      display_name: identity.display_name,
      organization_id: identity.organization_id,
      org_name: orgName
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get Validation Rules
app.get('/api/rules', async (req, res) => {
  const { accessToken, instanceUrl } = req.cookies;
  if (!accessToken || !instanceUrl) return res.status(401).json({ error: 'Unauthorized' });

  const conn = new jsforce.Connection({ accessToken, instanceUrl });
  try {
    console.log('Fetching basic rules list...');
    // Query only essential fields for the list
    const query = "SELECT Id, ValidationName, Active, Description FROM ValidationRule WHERE EntityDefinition.DeveloperName = 'Account'";
    const result = await conn.tooling.query(query);
    res.json(result.records);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update Validation Rule
app.post('/api/rules/update', async (req, res) => {
  const { accessToken, instanceUrl } = req.cookies;
  if (!accessToken || !instanceUrl) return res.status(401).json({ error: 'Unauthorized' });

  const { rules } = req.body; // Array of { Id, Active }
  const conn = new jsforce.Connection({ accessToken, instanceUrl });

  try {
    const results = [];
    
    // For each rule, fetch the latest full metadata first
    for (const rule of rules) {
      console.log(`[v2] Fetching full metadata for: ${rule.Id}`);
      const fullRule = await conn.tooling.sobject('ValidationRule').retrieve(rule.Id);
      
      const updateResult = await conn.tooling.sobject('ValidationRule').update({
        Id: rule.Id,
        Metadata: {
          ...fullRule.Metadata,
          active: rule.Active
        }
      });
      results.push(updateResult);
    }

    console.log('[v2] All rules updated successfully');
    res.json({ success: true, results });
  } catch (err) {
    console.error('Deployment error:', err.message);
    res.status(500).json({ error: 'Deployment failed', details: err.message });
  }
});

// Logout
app.get('/api/auth/logout', (req, res) => {
  res.clearCookie('accessToken');
  res.clearCookie('instanceUrl');
  res.redirect('/');
});

module.exports = app;
