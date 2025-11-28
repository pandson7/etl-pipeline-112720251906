#!/usr/bin/env node
import * as cdk from 'aws-cdk-lib';
import { EtlPipelineStack112720251906 } from '../lib/cdk-app-stack';

const app = new cdk.App();
new EtlPipelineStack112720251906(app, 'EtlPipelineStack112720251906', {
  env: {
    account: process.env.CDK_DEFAULT_ACCOUNT,
    region: process.env.CDK_DEFAULT_REGION,
  },
});
