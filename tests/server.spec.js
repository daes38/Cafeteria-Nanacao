const request = require("supertest");
const server = require("../index");

describe("Operaciones CRUD de cafes", () => {

  it("1) GET /cafes devuelve 200 y un arreglo con al menos 1 objeto", async () => {
    const res = await request(server).get("/cafes");

    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThan(0);

    //Para que el primer elemento sea un objeto con propiedades esperables

    expect(typeof res.body[0]).toBe("object");
    expect(res.body[0]).toHaveProperty("id");
    expect(res.body[0]).toHaveProperty("nombre");
  });

  it("2) DELETE /cafes/:id con id inexistente devuelve 404", async () => {
    const idInexistente = 9999;

    const res = await request(server)
      .delete(`/cafes/${idInexistente}`)
      // Esta ruta exige Authorization, sino va a devolver 400
      .set("Authorization", "token-de-prueba");

    expect(res.statusCode).toBe(404);
    expect(res.body).toHaveProperty("message");
  });

  it("3) POST /cafes agrega un nuevo café y devuelve 201", async () => {
    const nuevoCafe = { id: 5, nombre: "Latte" };

    const res = await request(server)
      .post("/cafes")
      .send(nuevoCafe);

    expect(res.statusCode).toBe(201);
    expect(Array.isArray(res.body)).toBe(true);

    // Para que dentro del array venga ya ek cafe agregado
    expect(res.body).toEqual(
      expect.arrayContaining([expect.objectContaining(nuevoCafe)])
    );

    // Cn esto lo borro para no contaminar el resto de tests
    await request(server)
      .delete(`/cafes/${nuevoCafe.id}`)
      .set("Authorization", "token-de-prueba")
      .expect(200);
  });

  it("4) PUT /cafes/:id devuelve 400 si el id params es distinto al id del payload", async () => {
    const payload = { id: 2, nombre: "Americano XL" };

    const res = await request(server)
      .put("/cafes/1") // distinto al payload.id (2)
      .send(payload);

    expect(res.statusCode).toBe(400);
    expect(res.body).toHaveProperty("message");
  });

});
