# Relatório em Minutos — como colocar no ar (versão gratuita)

O código já está pronto e usa o **Google Gemini** (tier gratuito, sem
cartão de crédito). Faltam só as contas — essa parte só você consegue
fazer, porque exige seu e-mail/identidade. São 3 passos.

## 1. Pegar sua chave gratuita do Google Gemini
1. Acesse **aistudio.google.com**
2. Entre com sua conta Google (não pede cartão)
3. Clique em **"Get API key"** no menu lateral
4. Clique em **"Create API key"**, escolhe criar um projeto novo se pedir
5. Copia a chave gerada
6. Guarda em algum lugar seguro — você vai colar no Vercel no próximo passo

Isso te dá 1.500 relatórios grátis por dia, mais que suficiente pra
começar. Só não use pra dados sigilosos de cliente nessa fase gratuita,
porque o Google pode usar o que for enviado pra treinar os modelos deles.

## 2. Publicar o site (Vercel — grátis)
1. Crie uma conta em vercel.com (pode entrar com GitHub)
2. Se ainda não tem, crie uma conta em github.com e suba essa pasta como um
   repositório novo (dá pra arrastar os arquivos direto no site do GitHub)
3. No Vercel, clique "Add New Project", conecte o repositório
4. Antes de clicar em "Deploy", vá em "Environment Variables" e adicione:
   - Nome: `GEMINI_API_KEY`
   - Valor: a chave que você pegou no passo 1
5. Clique em Deploy — em 1-2 minutos seu site está no ar com um link tipo
   `relatorio-em-minutos.vercel.app`
6. (Opcional) Compre um domínio (ex: relatorioemminutos.com.br, uns R$40/ano
   na Registro.br ou Namecheap) e conecte nas configurações do projeto no
   Vercel — é só apontar o DNS, o próprio Vercel te guia

## 3. Configurar o pagamento (Stripe)
1. Crie uma conta em stripe.com (aceita empresa ou pessoa física/MEI)
2. Vá em "Payment Links" → "Create payment link"
3. Cria um produto "Relatório em Minutos — assinatura mensal", preço R$29
   (ou o valor que você decidir), recorrência mensal
4. Copie o link gerado
5. Abra o arquivo `app/page.js`, ache a linha:
   ```
   const PAYMENT_LINK = "https://buy.stripe.com/SEU_LINK_AQUI";
   ```
   e troca pelo link que você copiou
6. Suba essa mudança no GitHub — o Vercel atualiza o site sozinho

Se preferir Pix sem taxa internacional, dá pra trocar o Stripe por
Kirvano, Hotmart ou Mercado Pago Checkout Pro — o processo é parecido:
criar o produto lá, pegar o link, colar no lugar do PAYMENT_LINK.

## Resumindo o que cada coisa faz
- **Google Gemini**: é o "cérebro" que escreve os relatórios (grátis até 1.500/dia)
- **Vercel**: é onde o site fica hospedado (o "endereço" na internet, grátis)
- **Stripe**: é quem cobra o cliente e te manda o dinheiro (só cobra % em cima do que você vender)

Total gasto pra colocar no ar: **R$0**, exceto se comprar domínio próprio
(opcional). Depois que estiver rodando, qualquer pessoa pode acessar o
link, gerar relatórios, e assinar clicando no botão de pagamento.

## Se algum dia passar de 1.500 relatórios/dia
Ótimo problema de ter — nesse ponto vale migrar pro Gemini pago (barato,
paga só o que usar) ou trocar pra Anthropic/OpenAI. Me chama que eu ajusto
o código quando chegar lá.
