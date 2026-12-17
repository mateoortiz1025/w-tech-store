build-ApiFunction:
	node ./node_modules/@nestjs/cli/bin/nest.js build
	printf "import lambdaModule from './lambda.js';\nexport const handler = lambdaModule.handler ?? lambdaModule.default?.handler;\n" > dist/entry.mjs
	./node_modules/esbuild/bin/esbuild dist/entry.mjs --bundle --platform=node --target=node22 --format=esm --banner:js="import { createRequire as __createRequire } from 'node:module'; const require = __createRequire(import.meta.url);" --external:@nestjs/microservices --external:@nestjs/microservices/microservices-module --external:@nestjs/websockets --external:@nestjs/websockets/socket-module --external:class-transformer/storage --external:@fastify/static --external:swagger-ui-dist --outfile="$(ARTIFACTS_DIR)/lambda.mjs"
	mkdir -p "$(ARTIFACTS_DIR)/node_modules"
	cp -R node_modules/swagger-ui-dist "$(ARTIFACTS_DIR)/node_modules/swagger-ui-dist"
