#!/usr/bin/env node

import 'source-map-support/register';
import * as cdk from 'aws-cdk-lib';
import { OneBankRailStack } from './one-bank-rail-stack';

const app = new cdk.App();
new OneBankRailStack(app, 'OneBankRailStack', {
  env: {
    account: process.env.CDK_DEFAULT_ACCOUNT,
    region: process.env.CDK_DEFAULT_REGION || 'us-east-1',
  },
});


