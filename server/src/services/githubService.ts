import axios, { AxiosInstance } from 'axios';
import { config } from '../config/env.js';
import { GitHubUserProfile, GitHubRepository } from '../types/github.js';

class GitHubService {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: 'https://api.github.com',
      headers: {
        Accept: 'application/vnd.github.v3+json',
        ...(config.githubToken ? { Authorization: `Bearer ${config.githubToken}` } : {}),
      },
      timeout: 10000,
    });
  }

  public async getUserProfile(username: string): Promise<GitHubUserProfile> {
    try {
      const response = await this.client.get<GitHubUserProfile>(`/users/${username}`);
      return response.data;
    } catch (error: any) {
      if (error.response?.status === 404) {
        throw new Error(`GitHub user "${username}" not found.`);
      }
      if (error.response?.status === 403) {
        throw new Error('GitHub API rate limit exceeded. Please provide a GITHUB_TOKEN in .env.');
      }
      throw new Error(`Failed to fetch GitHub profile: ${error.message}`);
    }
  }

  public async getUserRepositories(username: string): Promise<GitHubRepository[]> {
    try {
      // Fetch up to 100 most recent non-fork or all public repos
      const response = await this.client.get<GitHubRepository[]>(`/users/${username}/repos`, {
        params: {
          sort: 'updated',
          per_page: 100,
          type: 'owner',
        },
      });

      return response.data;
    } catch (error: any) {
      throw new Error(`Failed to fetch GitHub repositories: ${error.message}`);
    }
  }

  public async getRepoLanguages(owner: string, repo: string): Promise<Record<string, number>> {
    try {
      const response = await this.client.get<Record<string, number>>(`/repos/${owner}/${repo}/languages`);
      return response.data;
    } catch {
      return {};
    }
  }
}

export const githubService = new GitHubService();
