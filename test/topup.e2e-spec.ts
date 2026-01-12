import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';

describe('TopUp (e2e)', () => {
    let app: INestApplication;

    beforeEach(async () => {
        const moduleFixture: TestingModule = await Test.createTestingModule({
            imports: [AppModule],
        }).compile();

        app = moduleFixture.createNestApplication();
        await app.init();
    });

    it('/topups (POST) - Success', () => {
        return request(app.getHttpServer())
            .post('/topups')
            .send({
                phoneNumber: '50212345678',
                amount: 10.50,
            })
            .expect(201)
            .expect((res) => {
                expect(res.body).toHaveProperty('id');
                expect(res.body).toHaveProperty('status');
                expect(res.body).toHaveProperty('phoneNumber');
                expect(res.body).toHaveProperty('amount');
                expect(res.body).toHaveProperty('providerName');
            });
    });

    it('/topups (POST) - Invalid phone number', () => {
        return request(app.getHttpServer())
            .post('/topups')
            .send({
                phoneNumber: '50112345678', // Invalid: doesn't start with 502
                amount: 10.00,
            })
            .expect(400)
            .expect((res) => {
                expect(res.body).toHaveProperty('statusCode', 400);
                expect(res.body).toHaveProperty('message');
            });
    });

    it('/topups (POST) - Invalid amount', () => {
        return request(app.getHttpServer())
            .post('/topups')
            .send({
                phoneNumber: '50212345678',
                amount: 0, // Invalid: zero amount
            })
            .expect(400)
            .expect((res) => {
                expect(res.body).toHaveProperty('statusCode', 400);
                expect(res.body).toHaveProperty('message');
            });
    });

    it('/topups (POST) - Missing required fields', () => {
        return request(app.getHttpServer())
            .post('/topups')
            .send({
                phoneNumber: '50212345678',
                // amount is missing
            })
            .expect(400);
    });

    afterAll(async () => {
        await app.close();
    });
});