/**
 * @file GitService.js - Git Integration Service
 * @purpose Handle Git operations for configuration version control
 */

import { exec } from 'child_process';
import { promisify } from 'util';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const execAsync = promisify(exec);
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Get project root (go up from cms/server/services/)
const PROJECT_ROOT = join(__dirname, '..', '..', '..');

class GitService {
  constructor() {
    this.projectRoot = PROJECT_ROOT;
  }

  /**
   * Execute a git command
   */
  async executeGitCommand(command) {
    try {
      const { stdout, stderr } = await execAsync(command, {
        cwd: this.projectRoot,
        encoding: 'utf8'
      });
      
      if (stderr && !stderr.includes('warning')) {
        console.warn('Git stderr:', stderr);
      }
      
      return { success: true, output: stdout.trim(), error: stderr };
    } catch (error) {
      console.error('Git command failed:', error);
      return { 
        success: false, 
        output: '', 
        error: error.message,
        code: error.code 
      };
    }
  }

  /**
   * Get git status
   */
  async getStatus() {
    const result = await this.executeGitCommand('git status --porcelain');
    if (!result.success) {
      return result;
    }

    const changes = result.output.split('\n').filter(line => line.trim()).map(line => {
      // Handle different git status formats
      const match = line.match(/^(\S+)\s+(.+)$/);
      if (match) {
        const [, status, file] = match;
        return {
          status: status,
          file: file,
          type: this.getChangeType(status)
        };
      }
      return null;
    }).filter(Boolean);

    return {
      success: true,
      changes,
      total: changes.length
    };
  }

  /**
   * Get change type from git status code
   */
  getChangeType(status) {
    const codes = {
      'M': 'Modified',
      'A': 'Added',
      'D': 'Deleted',
      'R': 'Renamed',
      'C': 'Copied',
      'U': 'Unmerged',
      '??': 'Untracked',
      '?': 'Untracked',
      '!': 'Ignored'
    };
    return codes[status] || 'Unknown';
  }

  /**
   * Get commit history
   */
  async getCommitHistory(limit = 20) {
    const result = await this.executeGitCommand(
      `git log --oneline --pretty=format:"%h|%an|%ae|%ad|%s" --date=iso -${limit}`
    );
    
    if (!result.success) {
      return result;
    }

    const commits = result.output.split('\n').filter(line => line.trim()).map(line => {
      const [hash, author, email, date, message] = line.split('|');
      return {
        hash,
        author,
        email,
        date: new Date(date),
        message
      };
    });

    return {
      success: true,
      commits,
      total: commits.length
    };
  }

  /**
   * Get current branch
   */
  async getCurrentBranch() {
    const result = await this.executeGitCommand('git branch --show-current');
    return {
      success: result.success,
      branch: result.output || 'main'
    };
  }

  /**
   * Get all branches
   */
  async getBranches() {
    const result = await this.executeGitCommand('git branch -a');
    if (!result.success) {
      return result;
    }

    const branches = result.output.split('\n')
      .map(line => line.trim())
      .filter(line => line && !line.includes('->'))
      .map(line => ({
        name: line.replace(/^\*/, '').trim(),
        current: line.startsWith('*'),
        remote: line.startsWith('remotes/')
      }));

    return {
      success: true,
      branches
    };
  }

  /**
   * Create a new branch
   */
  async createBranch(branchName) {
    return await this.executeGitCommand(`git checkout -b ${branchName}`);
  }

  /**
   * Switch to a branch
   */
  async switchBranch(branchName) {
    return await this.executeGitCommand(`git checkout ${branchName}`);
  }

  /**
   * Stage changes
   */
  async stageChanges(files = []) {
    const filesArg = files.length > 0 ? files.join(' ') : '.';
    return await this.executeGitCommand(`git add ${filesArg}`);
  }

  /**
   * Commit changes
   */
  async commitChanges(message, files = []) {
    // Stage files first
    await this.stageChanges(files);
    
    // Commit
    return await this.executeGitCommand(`git commit -m "${message}"`);
  }

  /**
   * Get diff for a file
   */
  async getDiff(filePath) {
    return await this.executeGitCommand(`git diff ${filePath}`);
  }

  /**
   * Get diff for staged changes
   */
  async getStagedDiff() {
    return await this.executeGitCommand('git diff --staged');
  }

  /**
   * Reset changes
   */
  async resetChanges(files = []) {
    const filesArg = files.length > 0 ? files.join(' ') : '.';
    return await this.executeGitCommand(`git reset HEAD ${filesArg}`);
  }

  /**
   * Discard changes
   */
  async discardChanges(files = []) {
    const filesArg = files.length > 0 ? files.join(' ') : '.';
    return await this.executeGitCommand(`git checkout -- ${filesArg}`);
  }

  /**
   * Create a backup branch
   */
  async createBackupBranch(backupName = null) {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const branchName = backupName || `backup-${timestamp}`;
    
    const result = await this.executeGitCommand(`git checkout -b ${branchName}`);
    if (result.success) {
      await this.commitChanges(`Backup created: ${branchName}`);
    }
    
    return {
      success: result.success,
      branchName,
      message: result.success ? `Backup branch '${branchName}' created` : result.error
    };
  }

  /**
   * Get repository info
   */
  async getRepositoryInfo() {
    const [statusResult, branchResult, historyResult] = await Promise.all([
      this.getStatus(),
      this.getCurrentBranch(),
      this.getCommitHistory(5)
    ]);

    return {
      success: true,
      currentBranch: branchResult.branch,
      changes: statusResult.changes || [],
      totalChanges: statusResult.total || 0,
      recentCommits: historyResult.commits || [],
      lastCommit: historyResult.commits?.[0] || null
    };
  }

  /**
   * Check if repository is clean
   */
  async isRepositoryClean() {
    const status = await this.getStatus();
    return status.success && status.total === 0;
  }

  /**
   * Get file history
   */
  async getFileHistory(filePath, limit = 10) {
    const result = await this.executeGitCommand(
      `git log --oneline --pretty=format:"%h|%an|%ad|%s" --date=iso -${limit} -- ${filePath}`
    );
    
    if (!result.success) {
      return result;
    }

    const commits = result.output.split('\n').filter(line => line.trim()).map(line => {
      const [hash, author, date, message] = line.split('|');
      return {
        hash,
        author,
        date: new Date(date),
        message
      };
    });

    return {
      success: true,
      filePath,
      commits,
      total: commits.length
    };
  }
}

export default GitService;
