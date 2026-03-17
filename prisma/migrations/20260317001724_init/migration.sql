-- CreateTable
CREATE TABLE `PlanDeEstudio` (
    `id` VARCHAR(191) NOT NULL,
    `tituloMateria` VARCHAR(191) NOT NULL,
    `contenidosSolicitados` TEXT NOT NULL,
    `fechaParcial` DATETIME(3) NOT NULL,
    `fechaGeneracion` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `diasTotales` INTEGER NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `DiaDeEstudio` (
    `id` VARCHAR(191) NOT NULL,
    `diaNumero` INTEGER NOT NULL,
    `fechaAsignada` DATETIME(3) NOT NULL,
    `temasALeer` TEXT NOT NULL,
    `paginasAsignadas` VARCHAR(191) NOT NULL,
    `horasEstimadas` INTEGER NOT NULL,
    `completado` BOOLEAN NOT NULL DEFAULT false,
    `planId` VARCHAR(191) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `DiaDeEstudio` ADD CONSTRAINT `DiaDeEstudio_planId_fkey` FOREIGN KEY (`planId`) REFERENCES `PlanDeEstudio`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
