const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');

const PORT = 3000;
const VISITORS_LOG = 'visitors.log';
const BACKUP_LOG = 'backup.log';

const server = http.createServer((req, res) => {
    const { method, url } = req;

    // GET /updateUser - Append timestamp to visitors.log
    if (method === 'GET' && url === '/updateUser') {
        const timestamp = new Date().toISOString();
        const logEntry = `Visitor at: ${timestamp}\n`;
        
        fs.appendFile(VISITORS_LOG, logEntry, (err) => {
            if (err) {
                res.writeHead(500, { 'Content-Type': 'text/plain' });
                res.end('Error writing to log file');
                return;
            }
            res.writeHead(200, { 'Content-Type': 'text/plain' });
            res.end('User updated successfully');
        });
    }
    
    // GET /saveLog - Return full contents of visitors.log
    else if (method === 'GET' && url === '/saveLog') {
        fs.readFile(VISITORS_LOG, 'utf8', (err, data) => {
            if (err) {
                if (err.code === 'ENOENT') {
                    res.writeHead(200, { 'Content-Type': 'text/plain' });
                    res.end('Log file is empty');
                } else {
                    res.writeHead(500, { 'Content-Type': 'text/plain' });
                    res.end('Error reading log file');
                }
                return;
            }
            res.writeHead(200, { 'Content-Type': 'text/plain' });
            res.end(data || 'Log file is empty');
        });
    }
    
    // POST /backup - Copy visitors.log to backup.log
    else if (method === 'POST' && url === '/backup') {
        fs.copyFile(VISITORS_LOG, BACKUP_LOG, (err) => {
            if (err) {
                res.writeHead(500, { 'Content-Type': 'text/plain' });
                res.end('Error creating backup');
                return;
            }
            res.writeHead(200, { 'Content-Type': 'text/plain' });
            res.end('Backup created successfully');
        });
    }
    
    // GET /clearLog - Clear visitors.log
    else if (method === 'GET' && url === '/clearLog') {
        fs.writeFile(VISITORS_LOG, '', (err) => {
            if (err) {
                res.writeHead(500, { 'Content-Type': 'text/plain' });
                res.end('Error clearing log file');
                return;
            }
            res.writeHead(200, { 'Content-Type': 'text/plain' });
            res.end('Log cleared successfully');
        });
    }
    
    // GET /serverInfo - Return system info as JSON
    else if (method === 'GET' && url === '/serverInfo') {
        const serverInfo = {
            platform: os.platform(),
            arch: os.arch(),
            cpus: os.cpus().length,
            totalMemory: os.totalmem(),
            freeMemory: os.freemem(),
            uptime: os.uptime(),
            hostname: os.hostname(),
            nodeVersion: process.version
        };
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(serverInfo, null, 2));
    }
    
    // 404 for other routes
    else {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('Route not found');
    }
});

server.listen(PORT, () => {
    console.log('Server running at http://localhost:3000/')
});