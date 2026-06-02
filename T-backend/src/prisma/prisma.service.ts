import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { PrismaMssql } from '@prisma/adapter-mssql';

function parseConnectionString(url: string) {
  // Protocol part remove
  const withoutProtocol = url.replace('sqlserver://', '');
  
  // Split host:port and other params
  const parts = withoutProtocol.split(';');
  const hostPort = parts[0];
  const [server, portStr] = hostPort.split(':');
  const port = portStr ? Number(portStr) : 1433;
  
  const params: Record<string, string> = {};
  for (let i = 1; i < parts.length; i++) {
    const [key, val] = parts[i].split('=');
    if (key && val) {
      params[key.trim().toLowerCase()] = val.trim();
    }
  }
  
  return {
    server,
    port,
    database: params['database'] || 't_lms',
    user: params['user'] || 'sa',
    password: params['password'] || 'tuzemLMS22',
    options: {
      encrypt: false, // Node 25+ TLS IP adres kısıtlamasından kaçınmak için şifrelemeyi kapatıyoruz
      trustServerCertificate: true,
    }
  };
}

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  constructor() {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
      throw new Error('DATABASE_URL environment variable is not defined.');
    }
    
    // Parse connection string for MSSQL Driver Adapter (Required in Prisma 7)
    const mssqlConfig = parseConnectionString(connectionString);
    const adapter = new PrismaMssql(mssqlConfig);
    
    super({ adapter });
  }

  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
