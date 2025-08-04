document.addEventListener('DOMContentLoaded', () => {

    const { jsPDF } = window.jspdf;
    
    let monedaActual = "USD"; // Valor inicial de la moneda

    // Cambiar la moneda entre USD y COP
    document.getElementById('CurrencyCop').addEventListener('click', () => {
        monedaActual = "COP";
        console.log("Moneda cambiada a COP");
    });
    
    // Evento para cambiar a USD
    document.getElementById('CurrencyUsd').addEventListener('click', () => {
        monedaActual = "USD";
        console.log("Moneda cambiada a USD");
    });

    const createPDF = (callback) => {
        const doc = new jsPDF();
        const logoURL = './imagenes/Logo-LumenX.png'; // Reemplaza con la URL del logo de la empresa

        const getImageDataURL = (url) => {
            return new Promise((resolve, reject) => {
                const img = new Image();
                img.crossOrigin = 'Anonymous';
                img.onload = () => {
                    const canvas = document.createElement('canvas');
                    canvas.width = img.width;
                    canvas.height = img.height;
                    const ctx = canvas.getContext('2d');
                    ctx.drawImage(img, 0, 0);
                    resolve(canvas.toDataURL('image/png'));
                };
                img.onerror = () => {
                    reject(new Error('Error al cargar la imagen'));
                };
                img.src = url;
            });
        };

        function calcularTotalCantidad() {
            return carrito.reduce((total, producto) => total + producto.cantidad, 0);
        }

        const cliente = document.getElementById('cliente').value;
        const pais = document.getElementById('pais').value;
        const direccion = document.getElementById('direccion').value;
        const telefono = document.getElementById('telefono').value;
        const inversion = document.getElementById('inversion').value;
        const totalCantidad = calcularTotalCantidad();
        let descuento = parseFloat(document.getElementById('descuento').value) / 100;
        if (isNaN(descuento)) {
            descuento = 0; // Establece el descuento a 0 si el campo está vacío o no es un número
        }

        const formatDate = (date) => {
            const options = { year: 'numeric', month: 'long', day: 'numeric' };
            return date.toLocaleDateString('es-ES', options);
        };

        const fechaDocumento = new Date();
        const fechaVencimiento = new Date();
        fechaVencimiento.setDate(fechaDocumento.getDate() + 8);

        const fechaDocumentoStr = formatDate(fechaDocumento);
        const fechaVencimientoStr = formatDate(fechaVencimiento);

        Promise.all([getImageDataURL(logoURL)]).then(([logoDataURL]) => {
            doc.setFontSize(20);
            doc.text('LumenX', 70, 20);

            doc.setFontSize(12);
            doc.text('Nit  901507963', 69, 25);
            if (monedaActual === "COP"){
                doc.text('COTIZACIÓN', 90, 10);
            }else{
                doc.text('PREFORMA INVOICE', 90, 10);
            }
            doc.text(`Fecha Documento: ${fechaDocumentoStr}`, 120, 20);
            doc.text(`Fecha Vencimiento: ${fechaVencimientoStr}`, 120, 25);
            doc.setFontSize(10);
            doc.text(`DATOS DEL CLIENTE`, 15, 40);
            const clienteLines = doc.splitTextToSize(`CLIENTE: ${cliente}`, 90);
            const direccionLines = doc.splitTextToSize(`DIRECCIÓN: ${direccion}`, 90);

            let yPos = 45;
            doc.text(clienteLines, 15, yPos);
            yPos += (clienteLines.length - 1) * 5 + 5;
            doc.text(direccionLines, 15, yPos);
            yPos += (direccionLines.length - 1) * 5 + 5;

            doc.text(`PAÍS: ${pais}`, 15, yPos);
            yPos += 5;
            doc.text(`TELÉFONO: ${telefono}`, 15, yPos);
            yPos += 5;
            doc.text(`INVERSIÓN: ${monedaActual === "USD" ? "USD " : "COP "}${inversion}`, 15, yPos);
            doc.addImage(logoDataURL, 'PNG', 14, 14, 38, 23);

            doc.setFontSize(10);
            doc.text(`DATOS DE CONTÁCTO`, 110, 40);
            doc.text(`CHIEF OPERATING OFFICER `, 110, 45);
            doc.text(`JONATHAN ANDREY RONCANCIO CASTILLO `, 110, 50);
            doc.text(`DIRECCIÓN FABRICA: CL 21A # 69B - 87 Colombia`, 110, 55);
            doc.text(`CORREO: gerencia@lumenx.com.co`, 110, 60);
            doc.text(`TELÉFONO: +57 320 478 51 19 `, 110, 65);

            doc.setFontSize(10);
            doc.text('Página 1', 10, 290);
            doc.text('www.lumenx.com.co', 160, 290);

            doc.setLineWidth(0.1);
            doc.line(5, 70, 200, 70);

            doc.setFontSize(12);
            doc.text('Resumen de Compra', 10, 75);

            Promise.all(carrito.map(producto => getImageDataURL(producto.imagen)))
                .then(images => {
                    const tableData = carrito.map((producto, index) => [
                        (index + 1).toString(),
                        producto.color,
                        producto.nombre,
                        producto.cantidad.toString(),
                        `${monedaActual === "USD" ? "USD " : "COP "}${((producto.precio * (1 - descuento)) / (monedaActual === "COP" ? 1 : TIPO_DE_CAMBIO)).toFixed(2)}`,
                        `${monedaActual === "USD" ? "USD " : "COP "}${((producto.total * (1 - descuento)) / (monedaActual === "COP" ? 1 : TIPO_DE_CAMBIO)).toFixed(2)}`,
                        ''
                    ]);

                    doc.autoTable({
                        head: [['#', 'REF', 'Nombre', 'Cantidad', 'Precio', 'Total', 'Imagen']],
                        body: tableData,
                        startY: 80,
                        theme: 'grid',
                        headStyles: { fillColor: [0, 0, 0] },
                        columnStyles: {
                            0: { cellWidth: 10 },
                            1: { cellWidth: 23, halign: 'center' },
                            2: { cellWidth: 55 },
                            3: { cellWidth: 19, halign: 'center' },
                            4: { cellWidth: 25, halign: 'center' },
                            5: { cellWidth: 25, halign: 'center' },
                            6: { cellWidth: 25, cellPadding: 2 }
                        },
                        bodyStyles: {
                            minCellHeight: 20
                        },
                        didDrawCell: data => {
                            if (data.column.index === 6 && data.cell.section === 'body') {
                                const image = images[data.row.index];
                                if (image) {
                                    doc.addImage(image, 'PNG', data.cell.x + 2, data.cell.y + 2, 20, 15);
                                }
                            }
                        }
                    });

                    const pageHeight = doc.internal.pageSize.height;
                    let datosPagoStartY = doc.previousAutoTable.finalY + 10;

                    if (datosPagoStartY > pageHeight - 70) {
                        doc.addPage();
                        datosPagoStartY = 20;
                    }

                    // Calcular el subtotal - suma de todo lo que está en el carrito
                    const subtotalValor = carrito.reduce((total, producto) => {
                        return total + ((producto.total * (1 - descuento)) / (monedaActual === "COP" ? 1 : TIPO_DE_CAMBIO));
                    }, 0);
                    
                    // Formatear el subtotal según la moneda actual
                    const subtotalText = `${monedaActual === "USD" ? "USD " : "COP "}${subtotalValor.toFixed(2)}`;
                    
                    // Obtener el valor del flete
                    // const fleteValor = parseFloat(fleteText.replace(/[^0-9.,]/g, '').replace(',', '.'));
                    
                    // Gastos de exportación según moneda
                    const gastosExportacion = monedaActual === "USD" ? 320 : 0;
                    
                    // Calcular IVA (19%) solo si la moneda es COP
                    const ivaValor = monedaActual === "COP" ? subtotalValor * 0.19 : 0;
                    const ivaText = monedaActual === "COP" ? `COP ${ivaValor.toFixed(2)}` : "No aplica";
                    
                    // Calcular el total: subtotal + IVA + flete + gastos de exportación (cuando es COP)
                    const totalValor = monedaActual === "COP" 
                        ? subtotalValor + ivaValor  
                        : subtotalValor;
                    
                    const totalText = `${monedaActual === "USD" ? "USD " : "COP "}${totalValor.toFixed(2)}`;
                   

                    doc.setFontSize(11);
                    // Ajustar las etiquetas según la moneda
                    if (monedaActual === "COP") {
                        doc.text(110, datosPagoStartY + 4, `Subtotal: ${subtotalText}`);
                        doc.text(15, datosPagoStartY + 4, `Total peso: ${totalPesoElement.textContent}`);
                        doc.text(110, datosPagoStartY + 9, `Total IVA (19%): ${ivaText}`);
                        doc.text(15, datosPagoStartY + 9, `Total de productos: ${totalCantidad}`);
                        doc.setLineWidth(0.3);
                        doc.line(14,  datosPagoStartY - 1, 196,  datosPagoStartY - 1);
                        doc.line(14, datosPagoStartY + 16, 196, datosPagoStartY + 16);
                        doc.line(14, datosPagoStartY -1, 14, datosPagoStartY +16);
                        doc.line(196, datosPagoStartY -1, 196, datosPagoStartY +16);
                        doc.line(103, datosPagoStartY -1, 103, datosPagoStartY +16);
                        doc.setFontSize(12);
                        doc.setFont('helvetica', 'bold');
                        doc.text(110, datosPagoStartY + 14, `Total: ${totalText}`); datosPagoStartY += 5; // Ajustar la posición para los datos de pago
                    } else {

                        doc.text(16, datosPagoStartY + 4, `Total peso: ${totalPesoElement.textContent}`);
                        doc.text(16, datosPagoStartY + 9, `Total productos: ${totalCantidad}`);
                        doc.setFontSize(12);
                        doc.setFont('helvetica', 'bold');
                        doc.text(110, datosPagoStartY + 9, `Total Cotizacion: ${totalDolarElement.textContent}`);
    
                        doc.setLineWidth(0.2);
                        doc.line(14, datosPagoStartY - 1, 195, datosPagoStartY - 1);
                        doc.line(14, datosPagoStartY + 12, 195, datosPagoStartY + 12);
                        doc.line(14, datosPagoStartY - 1, 14, datosPagoStartY + 12);
                        doc.line(196, datosPagoStartY - 1, 196, datosPagoStartY + 12);
                     }
                    callback(doc);
                })
                .catch(error => {
                    console.error('Error al cargar las imágenes:', error);
                });
        })
        .catch(error => {
            console.error('Error al cargar el logo:', error);
        });
    };

    document.getElementById('download-pdf').addEventListener('click', () => {
        const cliente = document.getElementById('cliente').value;
        const pais = document.getElementById('pais').value;
        const direccion = document.getElementById('direccion').value;
        const telefono = document.getElementById('telefono').value;

        if (!cliente || !pais || !direccion || !telefono) {
            alert('Por favor, complete todos los campos antes de descargar el PDF.');
            return;
        }

        createPDF(doc => doc.save(`Preforma-${cliente}.pdf`));
        const cotizacion = {
           cliente: document.getElementById("cliente").value,
            direccion: document.getElementById("direccion").value,
            pais: document.getElementById("pais").value,
            telefono: document.getElementById("telefono").value,
            productos: JSON.parse(localStorage.getItem("carrito")),
            total: parseFloat(
                totalDolarElement.textContent
                    .replace(/[^\d,\.]/g, '')
                    .replace(/\./g, '')
                    .replace(/,/g, '.')
            ),
            asesor: document.getElementById("asesor").value,
            descuento: parseInt(document.getElementById("descuento").value) || 0,
        };
        const idExistente = localStorage.getItem("cotizacion_id");
        if (idExistente) {
            cotizacion.id = parseInt(idExistente); // Si existe un ID, se agregará para actualizar
        }


        fetch("https://cotizador.lumenx.com.co/guardar-cotizacion.php", {
            method: "POST",
            headers: {
            "Content-Type": "application/json"
            },
            body: JSON.stringify(cotizacion)
        })
        .then(res => res.text())
        .then(msg => {
            console.log("Cotización guardada:", msg);
            alert("Cotización guardada exitosamente");
        })
        .catch(err => {
            console.error("Error al guardar cotización:", err);
            alert("Hubo un error al guardar la cotización");
        });
        
    });
});