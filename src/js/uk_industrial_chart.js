/**
 * 英国工业化进程与人均人口寿命对比图表
 * 展示1760-1950年间英国的工业化指标与人均人口寿命变化
 * 包含煤炭产量、城市化率、人均人口寿命等关键指标
 */

function createUKIndustrialChart(containerId) {
    // 清空容器
    d3.select(`#${containerId}`).selectAll("*").remove();

    // 获取容器尺寸
    const container = d3.select(`#${containerId}`);
    const containerNode = container.node();
    const containerWidth = containerNode.getBoundingClientRect().width;
    
    // 响应式尺寸设置
    const margin = { top: 40, right: 80, bottom: 60, left: 80 };
    const width = Math.max(600, containerWidth - 40) - margin.left - margin.right; // 最小宽度600px
    const height = Math.max(300, width * 0.4) - margin.top - margin.bottom; // 高度为宽度的40%，最小300px

    // 创建SVG容器
    const svg = d3.select(`#${containerId}`)
        .append("svg")
        .attr("width", width + margin.left + margin.right)
        .attr("height", height + margin.top + margin.bottom)
        .attr("viewBox", `0 0 ${width + margin.left + margin.right} ${height + margin.top + margin.bottom}`)
        .attr("preserveAspectRatio", "xMidYMid meet")
        .style("width", "100%")
        .style("height", "auto");

    const g = svg.append("g")
        .attr("transform", `translate(${margin.left},${margin.top})`);

    // 历史数据（基于真实历史资料整理）
    const data = [
        // 工业革命初期 (1760-1800)
        { year: 1760, lifeExpectancy: 35.0, coalProduction: 6.0, urbanization: 20, period: "工业革命初期" },
        { year: 1770, lifeExpectancy: 35.2, coalProduction: 7.5, urbanization: 21, period: "工业革命初期" },
        { year: 1780, lifeExpectancy: 35.5, coalProduction: 8.5, urbanization: 22, period: "工业革命初期" },
        { year: 1790, lifeExpectancy: 35.8, coalProduction: 10.0, urbanization: 23, period: "工业革命初期" },
        { year: 1800, lifeExpectancy: 36.0, coalProduction: 11.0, urbanization: 25, period: "工业革命初期" },
        
        // 恩格斯停滞期 (1800-1850)
        { year: 1810, lifeExpectancy: 36.5, coalProduction: 15.0, urbanization: 28, period: "恩格斯停滞期" },
        { year: 1820, lifeExpectancy: 37.0, coalProduction: 20.0, urbanization: 32, period: "恩格斯停滞期" },
        { year: 1830, lifeExpectancy: 37.8, coalProduction: 25.0, urbanization: 36, period: "恩格斯停滞期" },
        { year: 1840, lifeExpectancy: 38.5, coalProduction: 32.5, urbanization: 41, period: "恩格斯停滞期" },
        { year: 1850, lifeExpectancy: 39.5, coalProduction: 37.5, urbanization: 45, period: "恩格斯停滞期" },
        
        // 公共卫生改革期 (1850-1900)
        { year: 1860, lifeExpectancy: 41.2, coalProduction: 45.0, urbanization: 50, period: "公共卫生改革" },
        { year: 1870, lifeExpectancy: 43.8, coalProduction: 55.0, urbanization: 55, period: "公共卫生改革" },
        { year: 1880, lifeExpectancy: 46.5, coalProduction: 68.0, urbanization: 61, period: "公共卫生改革" },
        { year: 1890, lifeExpectancy: 48.2, coalProduction: 75.0, urbanization: 67, period: "公共卫生改革" },
        { year: 1900, lifeExpectancy: 50.1, coalProduction: 85.0, urbanization: 72, period: "公共卫生改革" },
        
        // 科学医学时代 (1900-1950)
        { year: 1910, lifeExpectancy: 52.5, coalProduction: 95.0, urbanization: 75, period: "科学医学时代" },
        { year: 1918, lifeExpectancy: 41.0, coalProduction: 78.0, urbanization: 76, period: "科学医学时代", event: "西班牙流感" },
        { year: 1920, lifeExpectancy: 55.8, coalProduction: 88.0, urbanization: 77, period: "科学医学时代" },
        { year: 1930, lifeExpectancy: 59.2, coalProduction: 92.0, urbanization: 80, period: "科学医学时代" },
        { year: 1940, lifeExpectancy: 61.8, coalProduction: 85.0, urbanization: 82, period: "科学医学时代", event: "二战开始" },
        { year: 1945, lifeExpectancy: 66.2, coalProduction: 78.0, urbanization: 83, period: "科学医学时代", event: "二战结束" },
        { year: 1950, lifeExpectancy: 69.1, coalProduction: 95.0, urbanization: 84, period: "科学医学时代" }
    ];

    // 设置比例尺
    const xScale = d3.scaleLinear()
        .domain(d3.extent(data, d => d.year))
        .range([0, width]);

    // 左侧Y轴：人均人口寿命
    const yScaleLeft = d3.scaleLinear()
        .domain([30, 75])
        .range([height, 0]);

    // 右侧Y轴：工业化指标（标准化到0-100）
    const yScaleRight = d3.scaleLinear()
        .domain([0, 100])
        .range([height, 0]);

    // 创建线条生成器
    const lifeExpectancyLine = d3.line()
        .x(d => xScale(d.year))
        .y(d => yScaleLeft(d.lifeExpectancy))
        .curve(d3.curveMonotoneX);

    const coalProductionLine = d3.line()
        .x(d => xScale(d.year))
        .y(d => yScaleRight(d.coalProduction))
        .curve(d3.curveMonotoneX);

    const urbanizationLine = d3.line()
        .x(d => xScale(d.year))
        .y(d => yScaleRight(d.urbanization))
        .curve(d3.curveMonotoneX);

    // 添加网格线
    g.selectAll(".grid-line-x")
        .data(xScale.ticks(10))
        .enter()
        .append("line")
        .attr("class", "grid-line-x")
        .attr("x1", d => xScale(d))
        .attr("x2", d => xScale(d))
        .attr("y1", 0)
        .attr("y2", height)
        .attr("stroke", "#e0e0e0")
        .attr("stroke-width", 0.5);

    g.selectAll(".grid-line-y")
        .data(yScaleLeft.ticks(8))
        .enter()
        .append("line")
        .attr("class", "grid-line-y")
        .attr("x1", 0)
        .attr("x2", width)
        .attr("y1", d => yScaleLeft(d))
        .attr("y2", d => yScaleLeft(d))
        .attr("stroke", "#e0e0e0")
        .attr("stroke-width", 0.5);

    // 添加时期背景色
    const periods = [
        { start: 1760, end: 1800, color: "#ffebee", label: "工业革命初期" },
        { start: 1800, end: 1850, color: "#fff3e0", label: "恩格斯停滞期" },
        { start: 1850, end: 1900, color: "#e8f5e8", label: "公共卫生改革" },
        { start: 1900, end: 1950, color: "#e3f2fd", label: "科学医学时代" }
    ];

    periods.forEach(period => {
        g.append("rect")
            .attr("x", xScale(period.start))
            .attr("y", 0)
            .attr("width", xScale(period.end) - xScale(period.start))
            .attr("height", height)
            .attr("fill", period.color)
            .attr("opacity", 0.3);
    });

    // 绘制线条
    // 人均人口寿命线（主要指标）
    g.append("path")
        .datum(data)
        .attr("fill", "none")
        .attr("stroke", "#e74c3c")
        .attr("stroke-width", 4)
        .attr("d", lifeExpectancyLine);

    // 煤炭产量线
    g.append("path")
        .datum(data)
        .attr("fill", "none")
        .attr("stroke", "#34495e")
        .attr("stroke-width", 3)
        .attr("stroke-dasharray", "5,5")
        .attr("d", coalProductionLine);

    // 城市化率线
    g.append("path")
        .datum(data)
        .attr("fill", "none")
        .attr("stroke", "#3498db")
        .attr("stroke-width", 3)
        .attr("stroke-dasharray", "10,3")
        .attr("d", urbanizationLine);

    // 添加数据点
    g.selectAll(".life-expectancy-dot")
        .data(data)
        .enter()
        .append("circle")
        .attr("class", "life-expectancy-dot")
        .attr("cx", d => xScale(d.year))
        .attr("cy", d => yScaleLeft(d.lifeExpectancy))
        .attr("r", d => d.event ? 8 : 4)
        .attr("fill", d => d.event ? "#c0392b" : "#e74c3c")
        .attr("stroke", "white")
        .attr("stroke-width", 2);

    // 添加特殊事件标注
    const events = data.filter(d => d.event);
    
    events.forEach(event => {
        // 添加事件标注线
        g.append("line")
            .attr("x1", xScale(event.year))
            .attr("x2", xScale(event.year))
            .attr("y1", yScaleLeft(event.lifeExpectancy) - 20)
            .attr("y2", yScaleLeft(event.lifeExpectancy) - 60)
            .attr("stroke", "#c0392b")
            .attr("stroke-width", 2);

        // 添加事件文本
        g.append("text")
            .attr("x", xScale(event.year))
            .attr("y", yScaleLeft(event.lifeExpectancy) - 70)
            .attr("text-anchor", "middle")
            .attr("font-size", "12px")
            .attr("font-weight", "bold")
            .attr("fill", "#c0392b")
            .text(event.event);
    });

    // 添加坐标轴
    // X轴
    g.append("g")
        .attr("transform", `translate(0,${height})`)
        .call(d3.axisBottom(xScale).tickFormat(d3.format("d")))
        .append("text")
        .attr("x", width / 2)
        .attr("y", 40)
        .attr("fill", "black")
        .attr("text-anchor", "middle")
        .attr("font-size", "14px")
        .text("年份");

    // 左侧Y轴（人均人口寿命）
    g.append("g")
        .call(d3.axisLeft(yScaleLeft))
        .append("text")
        .attr("transform", "rotate(-90)")
        .attr("y", -50)
        .attr("x", -height / 2)
        .attr("fill", "#e74c3c")
        .attr("text-anchor", "middle")
        .attr("font-size", "14px")
        .attr("font-weight", "bold")
        .text("人均人口寿命（岁）");

    // 右侧Y轴（工业化指标）
    g.append("g")
        .attr("transform", `translate(${width},0)`)
        .call(d3.axisRight(yScaleRight))
        .append("text")
        .attr("transform", "rotate(-90)")
        .attr("y", 50)
        .attr("x", -height / 2)
        .attr("fill", "#2c3e50")
        .attr("text-anchor", "middle")
        .attr("font-size", "14px")
        .attr("font-weight", "bold")
        .text("工业化指标（标准化）");

    // 添加图例
    const legend = g.append("g")
        .attr("transform", `translate(20, 20)`);

    const legendData = [
        { label: "人均人口寿命", color: "#e74c3c", style: "solid" },
        { label: "煤炭产量", color: "#34495e", style: "dashed" },
        { label: "城市化率", color: "#3498db", style: "dotted" }
    ];

    legendData.forEach((item, i) => {
        const legendRow = legend.append("g")
            .attr("transform", `translate(0, ${i * 25})`);

        // 图例线条
        legendRow.append("line")
            .attr("x1", 0)
            .attr("x2", 30)
            .attr("y1", 0)
            .attr("y2", 0)
            .attr("stroke", item.color)
            .attr("stroke-width", 3)
            .attr("stroke-dasharray", item.style === "dashed" ? "5,5" : 
                                    item.style === "dotted" ? "10,3" : "none");

        // 图例文本
        legendRow.append("text")
            .attr("x", 35)
            .attr("y", 5)
            .attr("font-size", "12px")
            .attr("fill", "#2c3e50")
            .text(item.label);
    });

    // 添加时期标签
    periods.forEach((period, i) => {
        g.append("text")
            .attr("x", xScale(period.start) + (xScale(period.end) - xScale(period.start)) / 2)
            .attr("y", height + 25)
            .attr("text-anchor", "middle")
            .attr("font-size", "10px")
            .attr("fill", "#666")
            .text(period.label);
    });

    // 添加交互功能
    const tooltip = d3.select("body").append("div")
        .attr("class", "tooltip")
        .style("opacity", 0)
        .style("position", "absolute")
        .style("background", "rgba(0, 0, 0, 0.8)")
        .style("color", "white")
        .style("padding", "10px")
        .style("border-radius", "5px")
        .style("font-size", "12px")
        .style("pointer-events", "none");

    g.selectAll(".life-expectancy-dot")
        .on("mouseover", function(event, d) {
            tooltip.transition()
                .duration(200)
                .style("opacity", .9);
            
            let tooltipText = `年份: ${d.year}<br/>
                              人均人口寿命: ${d.lifeExpectancy}岁<br/>
                              煤炭产量: ${d.coalProduction}百万吨<br/>
                              城市化率: ${d.urbanization}%<br/>
                              时期: ${d.period}`;
            
            if (d.event) {
                tooltipText += `<br/>特殊事件: ${d.event}`;
            }
            
            tooltip.html(tooltipText)
                .style("left", (event.pageX + 10) + "px")
                .style("top", (event.pageY - 28) + "px");
        })
        .on("mouseout", function(d) {
            tooltip.transition()
                .duration(500)
                .style("opacity", 0);
        });

    // 添加标题
    g.append("text")
        .attr("x", width / 2)
        .attr("y", -10)
        .attr("text-anchor", "middle")
        .attr("font-size", "16px")
        .attr("font-weight", "bold")
        .attr("fill", "#2c3e50")
        .text("英国工业化进程与人均人口寿命变化对比图 (1760-1950)");
}

/**
 * 响应式图表调整
 */
function resizeChart() {
    const container = document.getElementById('uk-industrial-chart');
    if (container) {
        // 添加防抖处理，避免频繁重绘
        clearTimeout(window.ukChartResizeTimeout);
        window.ukChartResizeTimeout = setTimeout(() => {
            createUKIndustrialChart('uk-industrial-chart');
        }, 250);
    }
}

// 监听窗口大小变化
window.addEventListener('resize', resizeChart);
