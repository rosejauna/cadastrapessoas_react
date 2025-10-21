import React from "react";
import { Form, Input, Row, Col, Select, message } from "antd";

const { Option } = Select;

function CepForm({ form }) {

  // Permite apenas números

  const numeros = (valor) => valor.replace(/\D/g, "");

  // Função chamada ao digitar o CEP

  const handleCepChange = async (e) => {
    const cep = numeros(e.target.value);

  // Atualiza apenas o cep no objeto endereco

  form.setFieldsValue({
    endereco: { ...form.getFieldValue("endereco"), cep },
      });

      if (cep.length < 8) {
        form.setFieldsValue({
          endereco: {...form.getFieldValue("endereco"), logradouro: "", 
          bairro: "", cidade: "", uf: "", regiao: "",
          },
        });
        return;
      }

      if (cep.length === 8) {
        try {
          const resposta = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
          const dados = await resposta.json();
  
          if (dados.erro) throw new Error("CEP não encontrado!");  

   
  // Define a região a partir da UF

  const definirRegiao = (uf) => {
    const regioes = {
      "Norte": ["AC", "AP", "AM", "PA", "RO", "RR", "TO"],
      "Nordeste": ["AL", "BA", "CE", "MA", "PB", "PE", "PI", "RN", "SE"],
      "Centro-Oeste": ["DF", "GO", "MT", "MS"],
      "Sudeste": ["ES", "MG", "RJ", "SP"],
      "Sul": ["PR", "RS", "SC"],
    };

    for (const regiao in regioes) {
      if (regioes[regiao].includes(uf)) return regiao;
    }
    return "";
  };

    const regiao = definirRegiao(dados.uf);

      const dadosEndereco = {
        cep, logradouro: dados.logradouro, bairro: dados.bairro, 
        cidade: dados.localidade, uf: dados.uf, regiao,
        };

// Atualiza todo o endereço no form

        form.setFieldsValue({ endereco: dadosEndereco });
      } catch (error) {
        message.error(error.message);

        const limpar = { logradouro: "", bairro: "", cidade: "", uf: "", regiao: "" };
        form.setFieldsValue({ endereco: limpar });
      }
    }
  };

  return (
    <>
      <Form.Item 
      label="CEP" 
      name={["endereco", "cep"]} 
      rules={[{ required: true, message: "Informe o CEP!" }]}>

        <Input placeholder="00000000" 
        maxLength={8} 
        onChange={handleCepChange} />
      </Form.Item>

      <Form.Item
        label="Logradouro"
        name={["endereco", "logradouro"]}
        rules={[{ required: true, message: "Informe o logradouro!" }]}
      >
        <Input placeholder="Rua / Avenida" />
      </Form.Item>

      <Form.Item
        label="Bairro"
        name={["endereco", "bairro"]}
        rules={[{ required: true, message: "Informe o bairro!" }]}
      >
        <Input placeholder="Bairro" />
      </Form.Item>

      <Row gutter={8}>
        <Col span={13}>
          <Form.Item
            label="Cidade"
            name={["endereco", "cidade"]}
            rules={[{ required: true, message: "Informe a cidade!" }]}
          >
            <Input placeholder="Cidade" />
          </Form.Item>
        </Col>
        <Col span={3}>
          <Form.Item
            label="UF"
            name={["endereco", "uf"]}
            rules={[{ required: true, message: "Informe a UF!" }]}
          >
            <Input placeholder="UF" maxLength={2} />
          </Form.Item>
        </Col>
        <Col span={8}>
         <Form.Item
            label="Região"
            name={["endereco", "regiao"]}
            rules={[{ required: true, message: "Selecione a região!" }]}
          >
            <Select placeholder="Selecione">
              <Option value="Norte">Norte</Option>
              <Option value="Nordeste">Nordeste</Option>
              <Option value="Centro-Oeste">Centro-Oeste</Option>
              <Option value="Sudeste">Sudeste</Option>
              <Option value="Sul">Sul</Option>
            </Select>
          </Form.Item>
        </Col>
      </Row>
    </>
  );
}

export default CepForm;