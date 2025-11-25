# One Bank Rail - Hackathon Project

> **AWS Serverless Payments Transfer System**

A full-stack hackathon project demonstrating enterprise-grade serverless architecture with React frontend and AWS backend (API Gateway, Lambda, DynamoDB).

---

## 🎯 Project Overview

**One Bank Rail** is a payments transfer system that showcases:

- **Frontend:** React 19 + Vite + AWS Cognito authentication
- **Backend:** AWS API Gateway + Lambda (Python) + DynamoDB
- **Architecture:** Serverless, scalable, production-ready patterns
- **Security:** AWS Cognito OIDC/OAuth 2.0, Bearer token authentication

---

## 📁 Repository Structure

```
aws-hackathon-one-bank-rail/
├── frontend/          # React frontend application
│   ├── src/          # Source code
│   ├── configs/      # Configuration files
│   ├── docs/         # Frontend documentation
│   └── README.md     # Frontend setup & development guide
│
├── backend/          # AWS CDK + Lambda functions
│   ├── cdk/         # CDK infrastructure code
│   ├── lambdas/     # Lambda function code
│   └── README.md    # Backend setup & deployment guide
│
└── README.md         # This file (root overview)
```

---

## 🚀 Quick Start

### Frontend

See [`frontend/README.md`](frontend/README.md) for:
- Installation instructions
- Development setup
- Environment variables
- Build & deployment

**Quick commands:**
```bash
cd frontend
pnpm install
pnpm dev
```

### Backend

See [`backend/README.md`](backend/README.md) for:
- CDK deployment instructions
- Lambda development
- AWS configuration
- API endpoints

**Quick commands:**
```bash
cd backend
# Follow backend README for setup
```

---

## 🎯 Hackathon Demo Flows

**Main routes to demonstrate:**
- `/one-bank/transfers` - Transfers dashboard
- `/one-bank/transfers/new` - Create new transfer
- `/one-bank/metrics` - Real-time metrics
- `/one-bank/reconciliation` - Reconciliation engine

See [`frontend/docs/ARCHITECTURE_FRONTEND.md`](frontend/docs/ARCHITECTURE_FRONTEND.md) for complete frontend architecture.

---

## 🏗️ Architecture

### Frontend
- **Tech Stack:** React 19, Vite, Tailwind CSS 4, react-oidc-context
- **Authentication:** AWS Cognito Hosted UI (OIDC/OAuth 2.0)
- **API Client:** REST API calls to AWS API Gateway
- **State Management:** Multi-context pattern (Auth, Theme, Notification, Data)

### Backend
- **Infrastructure:** AWS CDK (TypeScript/Python)
- **API:** API Gateway REST API
- **Compute:** AWS Lambda (Python)
- **Database:** DynamoDB
- **Authentication:** Cognito User Pool authorizer

---

## 📚 Documentation

### Frontend Documentation
- **[Frontend Architecture](frontend/docs/ARCHITECTURE_FRONTEND.md)** - Complete technical overview
- **[Frontend Decisions](frontend/docs/FRONTEND_DECISIONS.md)** - Design decisions & trade-offs
- **[Frontend README](frontend/README.md)** - Setup & development guide

### Backend Documentation
- See `backend/README.md` for backend-specific documentation

---

## 🔐 Security

- **Authentication:** AWS Cognito Hosted UI
- **API Security:** Cognito User Pool authorizer on API Gateway
- **Tokens:** ID token sent as `Authorization: Bearer <ID_TOKEN>`
- **No secrets in code:** All credentials via environment variables

---

## 🚢 Deployment

### Frontend
- **Development:** `pnpm dev` (localhost:5173)
- **Production:** Build to `dist/index.html`, deploy to CloudFront + S3
- **URL:** `https://dqpvwdeynxxed.cloudfront.net/`

### Backend
- **Infrastructure:** Deploy via AWS CDK
- **API Gateway:** `https://05c3z52cid.execute-api.us-east-1.amazonaws.com/prod`

---

## 🛠️ Development

### Prerequisites
- **Node.js** 18+ and **pnpm** (frontend)
- **Python** 3.11+ (backend)
- **AWS CLI** configured (backend)
- **AWS CDK** installed (backend)

### Environment Variables

**Frontend:** See `frontend/.env.example` (if exists) or `frontend/README.md`

**Backend:** See `backend/README.md` for required environment variables

---

## 📊 Project Status

✅ **Frontend:** Complete with authentication, API integration, metrics, reconciliation  
✅ **Backend:** Serverless API with transfers, metrics, reconciliation endpoints  
✅ **Documentation:** Comprehensive architecture and decisions documentation  
✅ **Security:** Cognito authentication, Bearer token authorization  

---

## 🤝 Contributing

This is a hackathon project. For questions or issues, see the respective README files:
- Frontend: `frontend/README.md`
- Backend: `backend/README.md`

---

## 📄 License

ISC © RFHL Development Team

---

## 🔗 Quick Links

- **Frontend Architecture:** [`frontend/docs/ARCHITECTURE_FRONTEND.md`](frontend/docs/ARCHITECTURE_FRONTEND.md)
- **Frontend Decisions:** [`frontend/docs/FRONTEND_DECISIONS.md`](frontend/docs/FRONTEND_DECISIONS.md)
- **AWS Capabilities:** [`frontend/What%20We%20Have%20Working%20in%20AWS%20Right%20Now.md`](frontend/What%20We%20Have%20Working%20in%20AWS%20Right%20Now.md)

---

**Ready to explore?** Start with the [Frontend README](frontend/README.md) or [Backend README](backend/README.md) for detailed setup instructions.

