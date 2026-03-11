
import { expect } from '@playwright/test';

export class ApiHelpers {
  constructor(request) {
    this.request = request;
    this.apiUrl = 'https://training.bigbyte.academy/api';
    this.password = 'Cypress123';
  }

  async register() {
    const username = `cy${Math.random().toString().slice(2, 11)}`;
    const email = `${username}@mailinator.com`;

    const response = await this.request.post(`${this.apiUrl}/users`, {
      data: {
        user: {
          username: username,
          email: email,
          password: this.password
        }
      }
    });

    expect(response.status()).toBe(201);
    const responseBody = await response.json();
    
    const bio = responseBody.user.bio;
    const image = responseBody.user.image;
    const token = responseBody.user.token;
    
    const tokenData = {
      headers: {
        Authorization: `Token ${token}`
      },
      isAuth: true,
      loggedUser: {
        email: email,
        username: username,
        bio: bio,
        image: image,
        token: token
      }
    };

    return {
      email: email,
      username: username,
      token: token,
      tokenData: tokenData
    };
  }

  async createArticle(token, articleData = {}) {
    const defaultArticle = {
      title: `Test Article ${Math.random().toString().slice(2, 8)}`,
      description: 'Test article description',
      body: 'Test article body content',
      tagList: ['test', 'automation']
    };

    const article = { ...defaultArticle, ...articleData };

    const response = await this.request.post(`${this.apiUrl}/articles`, {
      headers: {
        Authorization: `Token ${token}`
      },
      data: {
        article: article
      }
    });

    expect(response.status()).toBe(201);
    return await response.json();
  }

  async deleteArticle(token, slug) {
    const response = await this.request.delete(`${this.apiUrl}/articles/${slug}`, {
      headers: {
        Authorization: `Token ${token}`
      }
    });

    expect(response.status()).toBe(204);
  }

  async followUser(token, username) {
    const response = await this.request.post(`${this.apiUrl}/profiles/${username}/follow`, {
      headers: {
        Authorization: `Token ${token}`
      }
    });

    expect(response.status()).toBe(200);
    return await response.json();
  }

  async unfollowUser(token, username) {
    const response = await this.request.delete(`${this.apiUrl}/profiles/${username}/follow`, {
      headers: {
        Authorization: `Token ${token}`
      }
    });

    expect(response.status()).toBe(200);
    return await response.json();
  }
}
